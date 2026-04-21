import crypto from "crypto";

export function normalizePhone(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}

export function hashPhone(normalized: string): string {
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

export function phoneLastFour(normalized: string): string {
  return normalized.slice(-4);
}
