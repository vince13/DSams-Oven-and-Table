export const SUBMISSION_STORAGE_ERROR = "This demonstration could not be saved in this browser. Enable browser storage or free up space, then try again. Your cart and entered details have not been cleared. No real order or enquiry was sent.";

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
