import "server-only";

export type FraudFlag = "ok" | "manual_review" | "auto_rejected";
export type VerificationDecision =
  | "auto_verified"
  | "manual_review"
  | "auto_rejected";

export function decideVerification(
  confidence: number,
  distanceMeters: number | null,
  fraudFlag: FraudFlag,
  fraudReason?: string,
): { decision: VerificationDecision; reason: string } {
  if (fraudFlag === "auto_rejected") {
    return { decision: "auto_rejected", reason: fraudReason ?? "fraud-rejected" };
  }

  if (fraudFlag === "manual_review") {
    return { decision: "manual_review", reason: fraudReason ?? "fraud-review" };
  }

  if (confidence >= 0.85 && (distanceMeters ?? Number.POSITIVE_INFINITY) <= 200) {
    return { decision: "auto_verified", reason: "high-confidence-match" };
  }

  if (
    confidence >= 0.35 &&
    confidence < 0.85 &&
    (distanceMeters === null || distanceMeters <= 800)
  ) {
    return { decision: "manual_review", reason: "confidence-review" };
  }

  if (distanceMeters !== null && distanceMeters > 200 && distanceMeters <= 800) {
    return { decision: "manual_review", reason: "distance-review" };
  }

  return { decision: "auto_rejected", reason: "low-confidence-match" };
}
