"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useParams } from "next/navigation";

type ClickPayload = {
  click_id: string;
  creator: {
    id: string;
    handle: string;
    name: string;
    avatar_url: string | null;
  } | null;
  campaign: {
    id: string;
    title: string;
    description: string | null;
  };
  hero_offer: {
    type: string;
    value_numeric: number | null;
    value_text: string | null;
    max_redemptions_total: number | null;
    valid_until: string | null;
  } | null;
  merchant: {
    id: string;
    name: string;
  };
  locations: Array<{
    id: string;
    name: string;
    address: string;
    lat: number | null;
    lng: number | null;
  }>;
  customer_cookie_id: string;
};

type ClaimPayload = {
  claim_id: string;
  claim_code: string;
  phone_last_4: string | null;
  expires_at: string | null;
  merchant_name: string;
  locations: Array<{
    id: string;
    name: string;
    address: string;
    lat: number | null;
    lng: number | null;
  }>;
  hero_offer: {
    type: string;
    value_numeric: number | null;
    value_text: string | null;
    valid_until: string | null;
  };
};

const COLORS = {
  ink: "#111111",
  paper: "#f6f1e8",
  sand: "#d8c1a0",
  rust: "#a4492a",
  gold: "#d3a43b",
  moss: "#59634b",
};

function formatOffer(offer: ClickPayload["hero_offer"] | ClaimPayload["hero_offer"]) {
  if (!offer) {
    return "Offer unavailable";
  }

  if (offer.type === "percent_off" && typeof offer.value_numeric === "number") {
    return `${offer.value_numeric}% OFF`;
  }
  if (offer.type === "fixed_amount" && typeof offer.value_numeric === "number") {
    return `$${(offer.value_numeric / 100).toFixed(2)} OFF`;
  }

  return offer.value_text ?? offer.type.replace(/_/g, " ").toUpperCase();
}

function formatClaimCode(raw: string) {
  return raw.match(/.{1,2}/g)?.join("-") ?? raw;
}

function formatDateTime(value: string | null) {
  if (!value) {
    return "NOT SET";
  }

  const date = new Date(value);
  const pad = (input: number) => `${input}`.padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function daysRemaining(validUntil: string | null) {
  if (!validUntil) {
    return null;
  }

  const diff = new Date(validUntil).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

async function parseJson<T>(response: Response) {
  const payload = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error ?? "Request failed.");
  }
  return payload;
}

export default function ScanLandingPage() {
  const params = useParams<{ shortCode: string }>();
  const shortCode = params.shortCode;
  const firedRef = useRef(false);

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [claimStatus, setClaimStatus] = useState<"idle" | "submitting">("idle");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [clickData, setClickData] = useState<ClickPayload | null>(null);
  const [claimData, setClaimData] = useState<ClaimPayload | null>(null);

  useEffect(() => {
    if (!shortCode || firedRef.current) {
      return;
    }

    firedRef.current = true;

    const recordClick = async () => {
      try {
        const response = await fetch("/api/attribution/click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ short_code: shortCode }),
        });

        const payload = await parseJson<ClickPayload>(response);
        setClickData(payload);
        setStatus("ready");
      } catch (clickError) {
        setError(clickError instanceof Error ? clickError.message : "LOAD FAILED");
        setStatus("error");
      }
    };

    void recordClick();
  }, [shortCode]);

  const remainingDays = useMemo(
    () => daysRemaining(clickData?.hero_offer?.valid_until ?? null),
    [clickData?.hero_offer?.valid_until],
  );

  const handleClaim = async () => {
    if (!clickData || claimStatus === "submitting") {
      return;
    }

    setClaimStatus("submitting");
    setError(null);

    try {
      const response = await fetch("/api/attribution/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          short_code: shortCode,
          click_id: clickData.click_id,
          phone: phone.trim() || undefined,
        }),
      });

      const payload = await parseJson<ClaimPayload>(response);
      setClaimData(payload);
    } catch (claimError) {
      setError(claimError instanceof Error ? claimError.message : "CLAIM FAILED");
    } finally {
      setClaimStatus("idle");
    }
  };

  if (status === "loading") {
    return (
      <main style={pageStyle}>
        <section style={shellStyle}>
          <div style={{ ...panelStyle, minHeight: 180, background: COLORS.sand }} />
          <div style={{ ...panelStyle, minHeight: 220 }} />
          <div style={{ ...panelStyle, minHeight: 180 }} />
        </section>
      </main>
    );
  }

  if (status === "error" || !clickData) {
    return (
      <main style={pageStyle}>
        <section style={shellStyle}>
          <div style={panelStyle}>
            <p style={eyebrowStyle}>SCAN ERROR</p>
            <h1 style={headingStyle}>CODE UNAVAILABLE</h1>
            <p style={bodyStyle}>{error ?? "PLEASE TRY AGAIN LATER."}</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      <section style={shellStyle}>
        <div style={{ ...panelStyle, background: COLORS.gold }}>
          <p style={eyebrowStyle}>PUSH V2 ATTRIBUTION</p>
          <h1 style={{ ...headingStyle, fontSize: "clamp(2.5rem, 9vw, 4.5rem)" }}>
            {formatOffer(clickData.hero_offer)}
          </h1>
          <p style={bodyStyle}>{clickData.campaign.title}</p>
          {clickData.campaign.description ? (
            <p style={{ ...bodyStyle, opacity: 0.8 }}>{clickData.campaign.description}</p>
          ) : null}
        </div>

        {clickData.creator ? (
          <div style={panelStyle}>
            <p style={eyebrowStyle}>CREATOR</p>
            <div style={rowStyle}>
              {clickData.creator.avatar_url ? (
                <img
                  alt={clickData.creator.name}
                  src={clickData.creator.avatar_url}
                  style={avatarImageStyle}
                />
              ) : (
                <div style={avatarFallbackStyle}>{clickData.creator.name.slice(0, 1)}</div>
              )}
              <div>
                <p style={labelStyle}>REFERRED BY @{clickData.creator.handle}</p>
                <p style={headingStyle}>{clickData.creator.name}</p>
              </div>
            </div>
          </div>
        ) : null}

        <div style={panelStyle}>
          <p style={eyebrowStyle}>MERCHANT</p>
          <h2 style={headingStyle}>{clickData.merchant.name}</h2>
          <p style={labelStyle}>STORE INFO</p>
          <div style={listStyle}>
            {clickData.locations.map((location) => (
              <div key={location.id} style={listItemStyle}>
                <strong style={{ display: "block", marginBottom: 6 }}>{location.name}</strong>
                <span>{location.address}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={panelStyle}>
          <p style={eyebrowStyle}>HERO OFFER</p>
          <div style={offerGridStyle}>
            <div>
              <p style={labelStyle}>TYPE</p>
              <p style={valueStyle}>{formatOffer(clickData.hero_offer)}</p>
            </div>
            <div>
              <p style={labelStyle}>LIMIT</p>
              <p style={valueStyle}>
                LIMITED {clickData.hero_offer?.max_redemptions_total ?? "UNLIMITED"}
              </p>
            </div>
            <div>
              <p style={labelStyle}>VALIDITY</p>
              <p style={valueStyle}>
                {remainingDays === null ? "NO EXPIRY" : `VALID ${remainingDays} DAYS`}
              </p>
            </div>
          </div>
        </div>

        {!claimData ? (
          <div style={panelStyle}>
            <label htmlFor="phone" style={labelStyle}>
              OPTIONAL: LEAVE PHONE TO SAVE CREDITS
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="E.G. 9175550123"
              style={inputStyle}
            />
            <button
              type="button"
              onClick={handleClaim}
              disabled={claimStatus === "submitting"}
              style={{
                ...buttonStyle,
                opacity: claimStatus === "submitting" ? 0.6 : 1,
                cursor: claimStatus === "submitting" ? "wait" : "pointer",
              }}
            >
              CLAIM OFFER
            </button>
            {error ? <p style={{ ...bodyStyle, color: COLORS.rust }}>{error}</p> : null}
          </div>
        ) : (
          <div style={{ ...panelStyle, background: COLORS.moss, color: COLORS.paper }}>
            <p style={{ ...eyebrowStyle, color: COLORS.paper }}>CLAIMED</p>
            <p style={labelStyle}>YOUR CODE</p>
            <p style={codeStyle}>{formatClaimCode(claimData.claim_code)}</p>
            <p style={bodyStyle}>
              {claimData.phone_last_4
                ? `TELL STAFF YOUR PHONE LAST 4 DIGITS ****${claimData.phone_last_4}`
                : "SHOW STAFF THIS CODE"}
            </p>
            <p style={bodyStyle}>VALID UNTIL {formatDateTime(claimData.expires_at)}</p>
          </div>
        )}
      </section>
    </main>
  );
}

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  background: COLORS.paper,
  color: COLORS.ink,
};

const shellStyle: CSSProperties = {
  width: "min(100%, 760px)",
  margin: "0 auto",
  padding: "24px 18px 40px",
  display: "grid",
  gap: 16,
};

const panelStyle: CSSProperties = {
  border: `2px solid ${COLORS.ink}`,
  borderRadius: 0,
  padding: 20,
  background: "#fffdf9",
};

const rowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 16,
};

const eyebrowStyle: CSSProperties = {
  margin: "0 0 12px",
  fontSize: 12,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  fontWeight: 700,
};

const headingStyle: CSSProperties = {
  margin: 0,
  fontFamily: '"Darky", "Arial Black", sans-serif',
  lineHeight: 1,
  textTransform: "uppercase",
};

const bodyStyle: CSSProperties = {
  margin: "10px 0 0",
  fontSize: 16,
  lineHeight: 1.45,
};

const labelStyle: CSSProperties = {
  margin: 0,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const valueStyle: CSSProperties = {
  margin: "8px 0 0",
  fontSize: 18,
  fontWeight: 700,
};

const avatarFallbackStyle: CSSProperties = {
  width: 72,
  height: 72,
  borderRadius: 0,
  border: `2px solid ${COLORS.ink}`,
  display: "grid",
  placeItems: "center",
  fontFamily: '"Darky", "Arial Black", sans-serif',
  fontSize: 28,
  textTransform: "uppercase",
  background: COLORS.sand,
};

const avatarImageStyle: CSSProperties = {
  width: 72,
  height: 72,
  objectFit: "cover",
  borderRadius: 0,
  border: `2px solid ${COLORS.ink}`,
};

const listStyle: CSSProperties = {
  display: "grid",
  gap: 12,
  marginTop: 16,
};

const listItemStyle: CSSProperties = {
  borderTop: `1px solid ${COLORS.ink}`,
  paddingTop: 12,
  fontSize: 15,
  lineHeight: 1.45,
};

const offerGridStyle: CSSProperties = {
  display: "grid",
  gap: 16,
};

const inputStyle: CSSProperties = {
  width: "100%",
  marginTop: 12,
  padding: "14px 16px",
  borderRadius: 0,
  border: `2px solid ${COLORS.ink}`,
  background: "#fff",
  fontSize: 18,
};

const buttonStyle: CSSProperties = {
  width: "100%",
  marginTop: 16,
  padding: "18px 16px",
  borderRadius: 0,
  border: `2px solid ${COLORS.ink}`,
  background: COLORS.rust,
  color: COLORS.paper,
  fontFamily: '"Darky", "Arial Black", sans-serif',
  fontSize: 20,
  textTransform: "uppercase",
};

const codeStyle: CSSProperties = {
  margin: "12px 0",
  fontFamily: '"CS Genio Mono", "SFMono-Regular", ui-monospace, monospace',
  fontSize: "clamp(2rem, 10vw, 3.5rem)",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};
