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
};

function formatClaimedAt(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatOffer(offer: RedeemResult["hero_offer"]) {
  switch (offer.type) {
    case "percent_off":
      return `${offer.value_numeric ?? 0}% OFF`;
    case "fixed_amount":
      return `$${offer.value_numeric ?? 0} OFF`;
    case "free_item":
      return offer.value_text ?? "FREE ITEM";
    case "bogo":
      return offer.value_text ?? "BOGO";
    default:
      return "OFFER";
  }
}

function normalizeErrorMessage(error?: string) {
  switch (error) {
    case "claim_not_found":
      return "未找到可兑换记录";
    case "wrong_merchant":
      return "该兑换记录不属于当前商家";
    case "offer_expired":
      return "该优惠已过期";
    case "offer_sold_out":
      return "该优惠已兑完";
    case "claim_already_redeemed":
      return "该记录已核销";
    default:
      return error?.startsWith("claim_already_")
        ? "该记录状态已变化，无法再次核销"
        : "兑换失败，请重试";
  }
}

export default function MerchantRedeemPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RedeemResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeClaimId, setActiveClaimId] = useState<string | null>(null);
  const [recentSuccess, setRecentSuccess] = useState<{
    claimId: string;
    message: string;
  } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  const resultCountLabel = useMemo(() => {
    if (!hasQuery) {
      return "WAITING FOR INPUT";
    }

    if (isSearching) {
      return "SEARCHING";
    }

    return `${results.length} RESULT${results.length === 1 ? "" : "S"}`;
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
            !Array.isArray(payload) && payload.error
              ? payload.error
              : "Search failed",
          );
        }

        setResults(Array.isArray(payload) ? payload : []);
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          return;
        }

        setResults([]);
        setSearchError(
          error instanceof Error ? error.message : "Search failed",
        );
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

      if (!response.ok) {
        const message =
          "error" in payload
            ? normalizeErrorMessage(payload.error)
            : "兑换失败，请重试";
        setRecentSuccess(null);
        pushToast("error", message);
        return;
      }

      const body = payload as RedeemResponse;
      const successMessage = "兑换成功 +15 credit";
      setResults((current) => current.filter((item) => item.claim_id !== claimId));
      setRecentSuccess({ claimId, message: successMessage });
      pushToast("success", successMessage);
    } catch {
      setRecentSuccess(null);
      pushToast("error", "网络异常，稍后再试");
    } finally {
      setActiveClaimId(null);
    }
  }

  return (
    <div className="redeem-page">
      <PageHeader
        eyebrow="OPERATIONS"
        title="Redeem"
        subtitle="Search by last four digits or a claim code, then redeem on behalf of the customer."
      />

      <section className="redeem-search-shell">
        <div className="redeem-search-card">
          <label className="redeem-search-label" htmlFor="redeem-query">
            手机后四位或兑换码
          </label>
          <input
            id="redeem-query"
            className="redeem-search-input"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="输入 4 位手机号或兑换码"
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
          <div className="redeem-inline-success" role="status">
            <span className="redeem-inline-success-label">LATEST</span>
            <span>{recentSuccess.message}</span>
          </div>
        ) : null}
      </section>

      {!hasQuery ? (
        <EmptyState title="输入手机后四位或兑换码开始" />
      ) : results.length === 0 && !isSearching && !searchError ? (
        <EmptyState
          title="No claims ready"
          description="没有找到状态为 claimed 的匹配记录。"
        />
      ) : (
        <section className="redeem-results-section" aria-live="polite">
          <div className="redeem-results-header">
            <p className="redeem-results-label">REDEEMABLE CLAIMS</p>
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
                      <dt>CODE</dt>
                      <dd>{result.claim_code}</dd>
                    </div>
                    <div>
                      <dt>PHONE</dt>
                      <dd>{result.phone_last_four ?? "----"}</dd>
                    </div>
                  </dl>
                </div>

                <div className="redeem-result-actions">
                  <button
                    type="button"
                    className="redeem-cta"
                    onClick={() => handleRedeem(result.claim_id)}
                    disabled={activeClaimId === result.claim_id}
                  >
                    {activeClaimId === result.claim_id ? "处理中" : "兑换"}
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
