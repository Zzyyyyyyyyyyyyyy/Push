"use client";

import { useEffect, useMemo, useState } from "react";

import { EmptyState, PageHeader } from "@/components/merchant/shared";
import "./redeem.css";

type RedeemResult = {
  claim_id: string;
  claim_code: string;
  creator: {
    handle: string | null;
    name: string | null;
  };
  hero_offer: {
    type: string | null;
    value_text: string | null;
    value_numeric: number | null;
  };
  campaign: {
    title: string | null;
  };
  claimed_at: string;
  status: string;
  phone_last_four: string | null;
};

type Toast = {
  id: number;
  tone: "success" | "error";
  message: string;
};

type RedeemResponse = {
  ok: boolean;
  error?: string;
  visit_id?: string;
  redemption_id?: string;
  offer_remaining?: number;
  is_bonus_position?: boolean;
  bonus_reward_text?: string | null;
  bonus_reward_description?: string | null;
  position_number?: number;
};

type RecentSuccessState = {
  claimId: string;
  message: string;
  is_bonus_position?: boolean;
  bonus_reward_text?: string | null;
  bonus_reward_description?: string | null;
  position_number?: number;
};

function formatClaimedAt(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatOffer(offer: RedeemResult["hero_offer"]) {
  switch (offer.type) {
    case "percent_off":
      return `${offer.value_numeric ?? 0}% off`;
    case "fixed_amount":
      return `$${offer.value_numeric ?? 0} off`;
    case "free_item":
      return offer.value_text ?? "Free item";
    case "bogo":
      return offer.value_text ?? "BOGO";
    default:
      return "Offer";
  }
}

function normalizeErrorMessage(error?: string) {
  switch (error) {
    case "claim_not_found":
      return "Claim not found";
    case "wrong_merchant":
      return "Wrong store";
    case "offer_expired":
      return "Offer expired";
    case "offer_sold_out":
      return "Sold out";
    case "claim_already_redeemed":
      return "Already redeemed";
    default:
      return error?.startsWith("claim_already_")
        ? "Status changed. Can't redeem."
        : "Redeem failed. Try again.";
  }
}

export default function MerchantRedeemPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RedeemResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeClaimId, setActiveClaimId] = useState<string | null>(null);
  const [recentSuccess, setRecentSuccess] = useState<RecentSuccessState | null>(
    null,
  );
  const [toasts, setToasts] = useState<Toast[]>([]);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  const resultCountLabel = useMemo(() => {
    if (!hasQuery) {
      return "Waiting for input";
    }

    if (isSearching) {
      return "Searching";
    }

    return `${results.length} result${results.length === 1 ? "" : "s"}`;
  }, [hasQuery, isSearching, results.length]);

  function pushToast(tone: Toast["tone"], message: string) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((current) => [...current, { id, tone, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2800);
  }

  useEffect(() => {
    if (!hasQuery) {
      setResults([]);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);

      try {
        const response = await fetch(
          `/api/merchant/redeem/search?q=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal },
        );
        const payload = (await response.json()) as RedeemResult[] | { error?: string };

        if (!response.ok) {
          throw new Error(
            !Array.isArray(payload) && payload.error ? payload.error : "Search failed",
          );
        }

        setResults(Array.isArray(payload) ? payload : []);
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          return;
        }

        setResults([]);
        setSearchError(error instanceof Error ? error.message : "Search failed");
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [hasQuery, trimmedQuery]);

  async function handleRedeem(claimId: string) {
    setActiveClaimId(claimId);

    try {
      const response = await fetch("/api/merchant/redeem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ claim_id: claimId }),
      });

      const payload = (await response.json()) as RedeemResponse | { error?: string };

      if (!response.ok || !("ok" in payload) || payload.ok !== true) {
        const message =
          "error" in payload
            ? normalizeErrorMessage(payload.error)
            : "Redeem failed. Try again.";
        setRecentSuccess(null);
        pushToast("error", message);
        return;
      }

      const body = payload;
      const isBonus = body.is_bonus_position === true;
      const successMessage = isBonus
        ? (body.bonus_reward_text ?? "Bonus drop")
        : "Redeemed +15 credit";

      setResults((current) => current.filter((item) => item.claim_id !== claimId));
      setRecentSuccess({
        claimId,
        message: successMessage,
        is_bonus_position: isBonus,
        bonus_reward_text: body.bonus_reward_text ?? null,
        bonus_reward_description: body.bonus_reward_description ?? null,
        position_number: body.position_number,
      });
      pushToast("success", successMessage);
    } catch {
      setRecentSuccess(null);
      pushToast("error", "Network error. Try again.");
    } finally {
      setActiveClaimId(null);
    }
  }

  const bonusPositionLabel =
    typeof recentSuccess?.position_number === "number"
      ? `Position #${recentSuccess.position_number}`
      : "Position #--";

  return (
    <div className="redeem-page">
      <PageHeader
        eyebrow="Operations"
        title="Redeem"
        subtitle="Search by last four digits or a claim code, then redeem on behalf of the customer."
      />

      <section className="redeem-search-shell">
        <div className="redeem-search-card">
          <label className="redeem-search-label" htmlFor="redeem-query">
            Phone last 4 or claim code
          </label>
          <input
            id="redeem-query"
            className="redeem-search-input"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Phone last 4 or claim code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          <div className="redeem-search-meta">
            <span>{resultCountLabel}</span>
            {searchError ? (
              <span className="redeem-search-error">{searchError}</span>
            ) : null}
          </div>
        </div>

        {recentSuccess ? (
          <div
            className={`redeem-inline-success${
              recentSuccess.is_bonus_position ? " redeem-inline-success--bonus" : ""
            }`}
            role="status"
          >
            {recentSuccess.is_bonus_position ? (
              <>
                <span className="redeem-inline-success-label">
                  🎁 Bonus drop — {bonusPositionLabel}
                </span>
                <span className="redeem-inline-success-bonus">
                  {recentSuccess.bonus_reward_text ?? "Bonus prize"}
                </span>
                {recentSuccess.bonus_reward_description ? (
                  <p className="redeem-inline-success-description">
                    {recentSuccess.bonus_reward_description}
                  </p>
                ) : null}
                <span className="redeem-inline-success-hint">
                  Hand this to the customer
                </span>
              </>
            ) : (
              <>
                <span className="redeem-inline-success-label">Latest</span>
                <span>{recentSuccess.message}</span>
              </>
            )}
          </div>
        ) : null}
      </section>

      {!hasQuery ? (
        <EmptyState
          title="Phone last 4 or claim code to start"
          description="Type a customer's phone last four or a claim code to find their unredeemed claims."
        />
      ) : results.length === 0 && !isSearching && !searchError ? (
        <EmptyState
          title="No claims ready"
          description="No claims found in claimed state matching that input."
        />
      ) : (
        <section className="redeem-results-section" aria-live="polite">
          <div className="redeem-results-header">
            <p className="redeem-results-label">Redeemable claims</p>
          </div>

          <div className="redeem-results-list">
            {results.map((result) => (
              <article className="redeem-result-card" key={result.claim_id}>
                <div className="redeem-result-copy">
                  <div className="redeem-result-topline">
                    <h2 className="redeem-result-handle">
                      {result.creator.handle ?? result.creator.name ?? "Unknown creator"}
                    </h2>
                    <span className="redeem-result-time">
                      {formatClaimedAt(result.claimed_at)}
                    </span>
                  </div>

                  <p className="redeem-result-offer">{formatOffer(result.hero_offer)}</p>
                  <p className="redeem-result-campaign">
                    {result.campaign.title ?? "Untitled campaign"}
                  </p>

                  <dl className="redeem-result-meta">
                    <div>
                      <dt>Code</dt>
                      <dd>{result.claim_code}</dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>{result.phone_last_four ?? "----"}</dd>
                    </div>
                  </dl>
                </div>

                <div className="redeem-result-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => handleRedeem(result.claim_id)}
                    disabled={activeClaimId === result.claim_id}
                  >
                    {activeClaimId === result.claim_id ? "Processing" : "Redeem"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="redeem-toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`redeem-toast redeem-toast--${toast.tone}`}
            role="status"
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
