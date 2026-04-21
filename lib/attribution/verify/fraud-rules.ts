import "server-only";

type FraudContext = {
  distinctQrsLast24h: number;
  scanAccuracyMeters: number | null;
  receiptTotalCents: number;
  merchantMedian90dCents: number | null;
  matchConfidence: number;
};

export function runFraudRules(context: FraudContext): {
  flag: "ok" | "manual_review" | "auto_rejected";
  reason?: string;
  distanceToleranceMeters: number;
} {
  const accuracy = context.scanAccuracyMeters ?? 0;
  let distanceToleranceMeters = 200;

  if (context.matchConfidence < 0.35) {
    return {
      flag: "auto_rejected",
      reason: "non-applicable-store",
      distanceToleranceMeters,
    };
  }

  if (context.distinctQrsLast24h > 5) {
    return {
      flag: "manual_review",
      reason: "device-abuse",
      distanceToleranceMeters,
    };
  }

  if (accuracy > 500) {
    distanceToleranceMeters = 300;
    return {
      flag: "manual_review",
      reason: "geo-accuracy-bad",
      distanceToleranceMeters,
    };
  }

  if (
    context.merchantMedian90dCents &&
    context.merchantMedian90dCents > 0 &&
    context.receiptTotalCents > context.merchantMedian90dCents * 3
  ) {
    return {
      flag: "manual_review",
      reason: "amount-anomaly",
      distanceToleranceMeters,
    };
  }

  return { flag: "ok", distanceToleranceMeters };
}
