export type ScanSession = {
  scanId: string | null;
  scannedAt: string;
  customerSessionId: string;
};

function getKey(shortCode: string) {
  return `push.scan.${shortCode}`;
}

export function getOrCreateCustomerSessionId() {
  if (typeof window === "undefined") {
    return "server-session";
  }

  const key = "push.customer-session";
  const existing = window.localStorage.getItem(key);
  if (existing) {
    return existing;
  }

  const next = window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  window.localStorage.setItem(key, next);
  return next;
}

export function saveScanSession(shortCode: string, session: ScanSession) {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(getKey(shortCode), JSON.stringify(session));
}

export function getScanSession(shortCode: string): ScanSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(getKey(shortCode));
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as ScanSession;
  } catch {
    return null;
  }
}

export function getScanTimestamp(shortCode: string) {
  return getScanSession(shortCode)?.scannedAt ?? null;
}

export function hasScannedThisSession(shortCode: string) {
  return getScanSession(shortCode) !== null;
}
