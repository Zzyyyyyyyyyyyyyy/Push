import crypto from "node:crypto";

import { NextResponse } from "next/server";

import { hashPhone, normalizePhone, phoneLastFour } from "@/lib/attribution/phone";
import { getPublicQrContext } from "@/lib/attribution/queries";
import { supabaseService } from "@/lib/supabase/service";

const PUSH_COOKIE_KEY = "push_cookie_id";
const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

type ClaimBody = {
  short_code?: string;
  click_id?: string;
  phone?: string;
};

type HeroOfferRow = {
  id: string;
  campaign_id: string;
  type: string;
  value_numeric: number | string | null;
  value_text: string | null;
  max_redemptions_total: number | null;
  redeemed_count: number | null;
  valid_until: string | null;
};

type ClaimRow = {
  claim_id: string;
  claim_code: string;
  claimed_at: string;
  status: string;
  customer_cookie_id: string | null;
  push_user_id: string | null;
  phone_hash: string | null;
};

type ClickRow = {
  click_id: string;
  customer_cookie_id: string | null;
  push_user_id: string | null;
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

function randomClaimCode() {
  return Array.from({ length: 6 }, () => BASE62[crypto.randomInt(BASE62.length)]).join("");
}

async function upsertCookieUserLink(
  supabase: ReturnType<typeof supabaseService>,
  cookieId: string,
  pushUserId: string,
) {
  const { error } = await supabase
    .from("customer_cookies")
    .update({
      push_user_id: pushUserId,
      last_seen_at: new Date().toISOString(),
    })
    .eq("cookie_id", cookieId);

  if (error) {
    throw new Error(error.message);
  }
}

async function ensureClickCredit(
  supabase: ReturnType<typeof supabaseService>,
  clickId: string,
  pushUserId: string,
  merchantId: string,
) {
  const { data: existing, error: existingError } = await supabase
    .from("credit_ledger")
    .select("id")
    .eq("linked_click_id", clickId)
    .eq("reason", "click")
    .maybeSingle<{ id: string }>();

  if (existingError) {
    throw new Error(existingError.message);
  }

  if (existing) {
    return;
  }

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

async function createOrResolveCustomerUser(
  supabase: ReturnType<typeof supabaseService>,
  cookieId: string,
  phone: string | undefined,
) {
  if (!phone) {
    return {
      pushUserId: null as string | null,
      phoneHash: null as string | null,
      phoneLast4: null as string | null,
    };
  }

  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    throw new Error("phone must contain at least one digit.");
  }

  const phoneHashValue = hashPhone(normalizedPhone);
  const last4 = phoneLastFour(normalizedPhone);

  const { data: existingUser, error: existingUserError } = await supabase
    .from("customer_users")
    .select("push_user_id")
    .eq("phone_hash", phoneHashValue)
    .maybeSingle<{ push_user_id: string }>();

  if (existingUserError) {
    throw new Error(existingUserError.message);
  }

  let pushUserId = existingUser?.push_user_id ?? null;

  if (!pushUserId) {
    const { data: createdUser, error: createUserError } = await supabase
      .from("customer_users")
      .insert({ phone_hash: phoneHashValue })
      .select("push_user_id")
      .single<{ push_user_id: string }>();

    if (createUserError) {
      throw new Error(createUserError.message);
    }

    pushUserId = createdUser.push_user_id;
  }

  await upsertCookieUserLink(supabase, cookieId, pushUserId);

  return {
    pushUserId,
    phoneHash: phoneHashValue,
    phoneLast4: last4,
  };
}

function buildClaimResponse(args: {
  claim: Pick<ClaimRow, "claim_id" | "claim_code">;
  merchantName: string;
  locations: Array<{
    id: string;
    name: string;
    address: string;
    city: string | null;
    state: string | null;
    zip: string | null;
    lat: number | null;
    lng: number | null;
  }>;
  heroOffer: HeroOfferRow;
  phoneLast4: string | null;
}) {
  return {
    claim_id: args.claim.claim_id,
    claim_code: args.claim.claim_code,
    phone_last_4: args.phoneLast4,
    expires_at: args.heroOffer.valid_until,
    merchant_name: args.merchantName,
    locations: args.locations.map((location) => ({
      id: location.id,
      name: location.name,
      address: formatLocationAddress(location),
      lat: location.lat,
      lng: location.lng,
    })),
    hero_offer: {
      type: args.heroOffer.type,
      value_numeric:
        args.heroOffer.value_numeric === null ? null : Number(args.heroOffer.value_numeric),
      value_text: args.heroOffer.value_text,
      valid_until: args.heroOffer.valid_until,
    },
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ClaimBody;
    const cookieId = readCookie(request.headers.get("cookie"), PUSH_COOKIE_KEY);

    if (!cookieId) {
      return NextResponse.json({ error: "push_cookie_id cookie is required." }, { status: 400 });
    }
    if (!body.short_code || !body.click_id) {
      return NextResponse.json(
        { error: "short_code and click_id are required." },
        { status: 400 },
      );
    }

    const supabase = supabaseService();
    const context = await getPublicQrContext(supabase, body.short_code);

    if (!context) {
      return NextResponse.json({ error: "QR code not found." }, { status: 404 });
    }
    if (context.qr.disabled) {
      return NextResponse.json({ error: "QR code is disabled." }, { status: 410 });
    }

    const { data: heroOffer, error: heroOfferError } = await supabase
      .from("hero_offers")
      .select("id, campaign_id, type, value_numeric, value_text, max_redemptions_total, redeemed_count, valid_until")
      .eq("campaign_id", context.campaign.id)
      .single<HeroOfferRow>();

    if (heroOfferError) {
      throw new Error(heroOfferError.message);
    }

    // Refuse to hand out claim codes for an offer that can no longer redeem.
    // Without this, customers get a code from /api/attribution/claim that
    // only fails at the counter when the merchant RPC returns
    // offer_expired / offer_sold_out — a terrible UX surprise.
    if (heroOffer.valid_until && new Date(heroOffer.valid_until) <= new Date()) {
      return NextResponse.json(
        { error: "offer_expired" },
        { status: 410 },
      );
    }
    if (
      heroOffer.max_redemptions_total !== null &&
      (heroOffer.redeemed_count ?? 0) >= heroOffer.max_redemptions_total
    ) {
      return NextResponse.json(
        { error: "offer_sold_out" },
        { status: 410 },
      );
    }

    const { data: click, error: clickError } = await supabase
      .from("click_events")
      .select("click_id, customer_cookie_id, push_user_id")
      .eq("click_id", body.click_id)
      .eq("short_code", context.qr.short_code)
      .maybeSingle<ClickRow>();

    if (clickError) {
      throw new Error(clickError.message);
    }
    if (!click) {
      return NextResponse.json({ error: "click not found." }, { status: 404 });
    }
    if (click.customer_cookie_id && click.customer_cookie_id !== cookieId) {
      return NextResponse.json({ error: "click does not belong to this cookie." }, { status: 403 });
    }

    const linkedIdentity = await createOrResolveCustomerUser(supabase, cookieId, body.phone);
    const pushUserId = linkedIdentity.pushUserId ?? click.push_user_id ?? null;
    const phoneHashValue = linkedIdentity.phoneHash;

    if (pushUserId) {
      const { error: clickLinkError } = await supabase
        .from("click_events")
        .update({ push_user_id: pushUserId, customer_cookie_id: cookieId })
        .eq("click_id", click.click_id);

      if (clickLinkError) {
        throw new Error(clickLinkError.message);
      }

      await ensureClickCredit(supabase, click.click_id, pushUserId, context.campaign.merchant_id);
    }

    // Dedup check has to span all three identity layers, not just the cookie.
    // A customer who clears cookies (or switches devices) but re-enters the
    // same phone must not get a second active claim for the same hero offer.
    // Build an OR filter that hits each available identity.
    const dedupeClauses: string[] = [
      `customer_cookie_id.eq.${cookieId}`,
    ];
    if (pushUserId) {
      dedupeClauses.push(`push_user_id.eq.${pushUserId}`);
    }
    if (phoneHashValue) {
      dedupeClauses.push(`phone_hash.eq.${phoneHashValue}`);
    }

    const { data: existingClaim, error: existingClaimError } = await supabase
      .from("offer_claims")
      .select("claim_id, claim_code, claimed_at, status, customer_cookie_id, push_user_id, phone_hash")
      .eq("hero_offer_id", heroOffer.id)
      .neq("status", "void")
      .or(dedupeClauses.join(","))
      .maybeSingle<ClaimRow>();

    if (existingClaimError) {
      throw new Error(existingClaimError.message);
    }

    if (existingClaim) {
      return NextResponse.json(
        buildClaimResponse({
          claim: existingClaim,
          merchantName: context.merchant.business_name,
          locations: context.applicable_locations,
          heroOffer,
          phoneLast4: linkedIdentity.phoneLast4,
        }),
      );
    }

    let insertedClaim: Pick<ClaimRow, "claim_id" | "claim_code"> | null = null;
    let lastInsertError: string | null = null;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const { data, error } = await supabase
        .from("offer_claims")
        .insert({
          click_id: click.click_id,
          hero_offer_id: heroOffer.id,
          campaign_id: context.campaign.id,
          creator_id: context.qr.creator_id,
          merchant_id: context.campaign.merchant_id,
          customer_cookie_id: cookieId,
          push_user_id: pushUserId,
          phone_hash: linkedIdentity.phoneHash,
          phone_last_four: linkedIdentity.phoneLast4,
          claim_code: randomClaimCode(),
          // Migration 020 defines enum values as claimed/redeemed/expired/void.
          status: "claimed",
        })
        .select("claim_id, claim_code")
        .single<Pick<ClaimRow, "claim_id" | "claim_code">>();

      if (!error) {
        insertedClaim = data;
        break;
      }

      lastInsertError = error.message;
      const code = typeof error.code === "string" ? error.code.toLowerCase() : "";
      const message = error.message.toLowerCase();
      const isClaimCodeCollision =
        code.includes("23505") &&
        (message.includes("claim_code") || message.includes("uq_offer_claims_claim_code"));

      if (!isClaimCodeCollision) {
        throw new Error(error.message);
      }
    }

    if (!insertedClaim) {
      throw new Error(lastInsertError ?? "Failed to create claim code.");
    }

    return NextResponse.json(
      buildClaimResponse({
        claim: insertedClaim,
        merchantName: context.merchant.business_name,
        locations: context.applicable_locations,
        heroOffer,
        phoneLast4: linkedIdentity.phoneLast4,
      }),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to claim offer.",
      },
      { status: 500 },
    );
  }
}
