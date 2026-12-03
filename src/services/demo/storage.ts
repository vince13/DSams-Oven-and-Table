export const SUBMISSION_STORAGE_ERROR = "This demonstration could not be saved in this browser. Enable browser storage or free up space, then try again. Your cart and entered details have not been cleared. No real order or enquiry was sent.";

export const DEMO_RETENTION_DAYS = 7;
export const DEMO_RETENTION_MS = DEMO_RETENTION_DAYS * 24 * 60 * 60 * 1000;
export const DEMO_EXPIRY_NOTICE = `Saved local demonstration data older than ${DEMO_RETENTION_DAYS} days expired and was cleared from this browser for your privacy.`;

export function demoExpiryIso(now = Date.now()): string {
  return new Date(now + DEMO_RETENTION_MS).toISOString();
}

export function isExpiredRecord(expiresAt: unknown, now = Date.now()): boolean {
  if (typeof expiresAt !== "string" || !expiresAt.trim()) return false;
  const parsed = Date.parse(expiresAt);
  return Number.isFinite(parsed) && parsed <= now;
}

function browserStorage(): Storage {
  if (typeof window === "undefined") throw new Error(SUBMISSION_STORAGE_ERROR);
  return window.localStorage;
}

/** A malformed previous payload must not prevent a new, valid demo submission. */
export function readLocalRecords(key: string): unknown[] {
  let raw: string | null;
  try {
    raw = browserStorage().getItem(key);
  } catch {
    throw new Error(SUBMISSION_STORAGE_ERROR);
  }
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalRecords(key: string, records: unknown[]): void {
  try {
    browserStorage().setItem(key, JSON.stringify(records));
  } catch {
    throw new Error(SUBMISSION_STORAGE_ERROR);
  }
}

export function removeLocalKey(key: string): void {
  try {
    const storage = browserStorage();
    if (typeof storage.removeItem === "function") {
      storage.removeItem(key);
    } else {
      storage.setItem(key, "");
    }
  } catch {
    throw new Error(SUBMISSION_STORAGE_ERROR);
  }
}

export function clearLocalRecords(key: string): void {
  try {
    const storage = browserStorage();
    if (typeof storage.removeItem === "function") {
      storage.removeItem(key);
    } else {
      storage.setItem(key, "[]");
    }
  } catch {
    throw new Error(SUBMISSION_STORAGE_ERROR);
  }
}

export function createDemoReference(prefix: "DS-DEMO" | "DS-ENQ"): string {
  // Use all 128 random bits rather than truncating IDs into collision-prone short codes.
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Secure reference generation is unavailable. Open this demo on HTTPS or localhost and try again. Nothing was submitted.");
  }
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return `${prefix}-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export function createShortDemoReference(prefix: "DS-JOB"): string {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Secure reference generation is unavailable. Open this demo on HTTPS or localhost and try again. Nothing was submitted.");
  }
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(3));
  return `${prefix}-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}
