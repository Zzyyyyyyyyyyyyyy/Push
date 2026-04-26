import crypto from "node:crypto";

import { NextResponse } from "next/server";

import { getPublicQrContext } from "@/lib/attribution/queries";
import { supabaseService } from "@/lib/supabase/service";

const PUSH_COOKIE_KEY = "push_cookie_id";
const COOKIE_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;

type ClickBody = {
  short_code?: string;
  user_agent?: string;
  referrer?: string;
};

type CustomerCookieRow = {
  cookie_id: string;
  push_user_id: string | null;
};

type HeroOfferRow = {
  id: string;
  type: string;
  value_numeric: number | string | null;
  value_text: string | null;
  max_redemptions_total: number | null;
  valid_until: string | null;
};

function readCookie(cookieHeader: string | null, name: string) {
  if (!cookieHeader) {
    return null;
  }

  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function normalizeIp(raw: string | null) {
  if (!raw) {
    return null;
  }

  const first = raw.split(",")[0]?.trim();
  return first ? first.toLowerCase() : null;
}

function hashIpFromRequest(request: Request) {
  const ip =
    normalizeIp(request.headers.get("x-forwarded-for")) ??
    normalizeIp(request.headers.get("x-real-ip"));

  return ip ? crypto.createHash("sha256").update(ip).digest("hex") : null;
}

function formatLocationAddress(location: {
  address: string;
  city: string | null;
  state: string | null;
  zip: string | null;
}) {
  return [location.address, [location.city, location.state, location.zip].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
}

async function getOrCreateCustomerCookie(
  supabase: ReturnType<typeof supabaseService>,
  requestedCookieId: string | null,
) {
  const cookieId = requestedCookieId ?? crypto.randomUUID();
  const now = new Date().toISOString();

  const { data: existing, error: existingError } = await supabase
    .from("customer_cookies")
    .select("cookie_id, push_user_id")
    .eq("cookie_id", cookieId)
    .maybeSingle<CustomerCookieRow>();

  if (existingError) {
    throw new Error(existingError.message);
  }

  if (existing) {
    const { data: updated, error: updateError } = await supabase
      .from("customer_cookies")
      .update({ last_seen_at: now })
      .eq("cookie_id", cookieId)
      .select("cookie_id, push_user_id")
      .single<CustomerCookieRow>();

    if (updateError) {
      throw new Error(updateError.message);
    }

    return { cookieId, row: updated, created: false };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("customer_cookies")
    .insert({
      cookie_id: cookieId,
      first_seen_at: now,
      last_seen_at: now,
    })
    .select("cookie_id, push_user_id")
    .single<CustomerCookieRow>();

  if (insertError) {
    throw new Error(insertError.message);
  }

  return { cookieId, row: inserted, created: true };
}

async function awardClickCredit(
  supabase: ReturnType<typeof supabaseService>,
  pushUserId: string,
  merchantId: string,
  clickId: string,
) {
  const { error: ledgerError } = await supabase.from("credit_ledger").insert({
    push_user_id: pushUserId,
    merchant_id: merchantId,
    amount: 1,
    reason: "click",
    linked_click_id: clickId,
  });

  if (ledgerError) {
    throw new Error(ledgerError.message);
  }

  const { data: user, error: userError } = await supabase
    .from("customer_users")
    .select("total_credit")
    .eq("push_user_id", pushUserId)
    .single<{ total_credit: number | null }>();

  if (userError) {
    throw new Error(userError.message);
  }

  const { error: updateError } = await supabase
    .from("customer_users")
    .update({ total_credit: Number(user.total_credit ?? 0) + 1 })
    .eq("push_user_id", pushUserId);

  if (updateError) {
    throw new Error(updateError.message);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ClickBody;

    if (!body.short_code) {
      return NextResponse.json({ error: "short_code is required." }, { status: 400 });
    }

    const supabase = supabaseService();
    const requestedCookieId = readCookie(request.headers.get("cookie"), PUSH_COOKIE_KEY);
    const { cookieId, row: customerCookie, created } = await getOrCreateCustomerCookie(
      supabase,
      requestedCookieId,
    );

    const context = await getPublicQrContext(supabase, body.short_code);
    if (!context) {
      return NextResponse.json({ error: "QR code not found." }, { status: 404 });
    }
    if (context.qr.disabled) {
      return NextResponse.json({ error: "QR code is disabled." }, { status: 410 });
    }

    const { data: heroOffer, error: heroOfferError } = await supabase
      .from("hero_offers")
      .select("id, type, value_numeric, value_text, max_redemptions_total, valid_until")
      .eq("campaign_id", context.campaign.id)
      .maybeSingle<HeroOfferRow>();

    if (heroOfferError) {
      throw new Error(heroOfferError.message);
    }

    const { data: clickEvent, error: clickError } = await supabase
      .from("click_events")
      .insert({
        short_code: context.qr.short_code,
        creator_id: context.qr.creator_id,
        campaign_id: context.campaign.id,
        merchant_id: context.campaign.merchant_id,
        customer_cookie_id: cookieId,
        push_user_id: customerCookie.push_user_id,
        ip_hash: hashIpFromRequest(request),
        user_agent: body.user_agent ?? request.headers.get("user-agent"),
        referrer: body.referrer ?? request.headers.get("referer"),
      })
      .select("click_id")
      .single<{ click_id: string }>();

    if (clickError) {
      throw new Error(clickError.message);
    }

    if (customerCookie.push_user_id) {
      await awardClickCredit(
        supabase,
        customerCookie.push_user_id,
        context.campaign.merchant_id,
        clickEvent.click_id,
      );
    }

    const response = NextResponse.json({
      click_id: clickEvent.click_id,
      creator: context.creator
        ? {
            id: context.creator.id,
            handle: (context.creator.instagram_handle ?? "").replace(/^@/, ""),
            name: context.creator.name,
            avatar_url: context.creator.avatar_url ?? null,
          }
        : null,
      campaign: {
        id: context.campaign.id,
        title: context.campaign.title,
        description: context.campaign.description,
      },
      hero_offer: heroOffer
        ? {
            type: heroOffer.type,
            value_numeric:
              heroOffer.value_numeric === null ? null : Number(heroOffer.value_numeric),
            value_text: heroOffer.value_text,
            max_redemptions_total: heroOffer.max_redemptions_total,
            valid_until: heroOffer.valid_until,
          }
        : null,
      merchant: {
        id: context.merchant.id,
        name: context.merchant.business_name,
      },
      locations: context.applicable_locations.map((location) => ({
        id: location.id,
        name: location.name,
        address: formatLocationAddress(location),
        lat: location.lat,
        lng: location.lng,
      })),
      customer_cookie_id: cookieId,
    });

    if (created || !requestedCookieId) {
      response.cookies.set({
        name: PUSH_COOKIE_KEY,
        value: cookieId,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: COOKIE_MAX_AGE_SECONDS,
        path: "/",
      });
    }

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to record attribution click.",
      },
      { status: 500 },
    );
  }
}
