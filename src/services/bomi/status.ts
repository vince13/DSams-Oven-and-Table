import { bomiStorefrontConfigured, readBomiStorefrontConfig } from "./config";
import { BomiStorefrontError, requestBomiStorefront } from "./client";

export type StorefrontConnectionState =
  | "not_configured"
  | "authentication_failed"
  | "storefront_unavailable"
  | "connected"
  | "temporarily_unavailable";

export interface StorefrontStatus {
  configured: boolean;
  connected: boolean;
  catalogueAvailable: boolean;
  state: StorefrontConnectionState;
}

const CACHE_MS = 5_000;
let cached: { expires: number; value: StorefrontStatus } | null = null;

export function resetStorefrontStatusCache() {
  cached = null;
}

function status(
  state: StorefrontConnectionState,
  extras: Partial<StorefrontStatus> = {},
): StorefrontStatus {
  return {
    configured: state !== "not_configured",
    connected: state === "connected",
    catalogueAvailable: state === "connected",
    state,
    ...extras,
  };
}

function classify(error: unknown): StorefrontStatus {
  if (error instanceof BomiStorefrontError) {
    if (error.status === 401 || error.code === "storefront_unauthorized") {
      return status("authentication_failed");
    }
    if (
      error.status === 404 ||
      error.code === "storefront_not_published" ||
      error.code === "storefront_not_found"
    ) {
      return status("storefront_unavailable");
    }
  }
  return status("temporarily_unavailable");
}

/** Probe the signed catalogue without returning credentials or upstream secrets. */
export async function diagnoseStorefrontConnection(
  env: Record<string, string | undefined> = process.env,
): Promise<StorefrontStatus> {
  if (!bomiStorefrontConfigured(env) || !readBomiStorefrontConfig(env)) {
    return status("not_configured", { configured: false });
  }
  if (cached && cached.expires > Date.now() && env === process.env) {
    return cached.value;
  }
  try {
    await requestBomiStorefront("/api/v1/storefront/catalogue?limit=1&offset=0", {
      timeoutMs: 8_000,
    });
    const value = status("connected");
    if (env === process.env) cached = { expires: Date.now() + CACHE_MS, value };
    return value;
  } catch (error) {
    const value = classify(error);
    if (env === process.env) cached = { expires: Date.now() + CACHE_MS, value };
    return value;
  }
}
