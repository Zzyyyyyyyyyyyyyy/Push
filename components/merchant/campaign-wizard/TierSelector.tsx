"use client";

export type CreatorTier =
  | "seed"
  | "explorer"
  | "operator"
  | "proven"
  | "closer"
  | "partner";

const TIERS: {
  id: CreatorTier;
  label: string;
  followers: string;
  score: string;
}[] = [
  {
    id: "seed",
    label: "Seed",
    followers: "< 1K",
    score: "0–199",
  },
  {
    id: "explorer",
    label: "Explorer",
    followers: "1K–5K",
    score: "200–399",
  },
  {
    id: "operator",
    label: "Operator",
    followers: "5K–20K",
    score: "400–599",
  },
  {
    id: "proven",
    label: "Proven",
    followers: "20K–50K",
    score: "600–749",
  },
  {
    id: "closer",
    label: "Closer",
    followers: "50K–200K",
    score: "750–899",
  },
  {
    id: "partner",
    label: "Partner",
    followers: "200K+",
    score: "900–1000",
  },
];

interface TierSelectorProps {
  value: string;
  onChange: (val: string) => void;
  error?: string;
}

export function TierSelector({ value, onChange, error }: TierSelectorProps) {
  return (
    <div>
      <div className="cw-tier-grid">
        {TIERS.map((tier) => {
          const active = value === tier.id;
          return (
            <button
              key={tier.id}
              type="button"
              className={[
                "btn-pill",
                "cw-tier-card",
                active ? "cw-tier-card--active" : "",
                tier.id === "partner" ? "cw-tier-card--partner" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onChange(tier.id)}
              aria-pressed={active}
              data-tier={tier.id}
            >
              <span className="cw-tier-dot" />
              <span className="cw-tier-name">{tier.label}</span>
              <span className="cw-tier-meta">{tier.followers} followers</span>
              <span className="cw-tier-score">Score {tier.score}</span>
            </button>
          );
        })}
      </div>
      {error && (
        <span className="cw-error-msg" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
