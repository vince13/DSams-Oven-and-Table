import { bomiStorefrontConfigured, readBomiStorefrontConfig } from "./config";
import { BomiStorefrontError, requestBomiStorefront } from "./client";
import {
  loadBrowsableMappedCatalogue,
  readCatalogueCacheMeta,
  type CatalogueFailureCategory,
} from "./catalogue-resilience";

export type StorefrontConnectionState =
  | "not_configured"
  | "authentication_failed"
  | "storefront_unavailable"
  | "connected"
  | "temporarily_unavailable";

export type CatalogueHealthState = "healthy" | "degraded" | "unavailable" | "not_configured";

export interface StorefrontStatus {
  configured: boolean;
  connected: boolean;
  catalogueAvailable: boolean;
  state: StorefrontConnectionState;
  catalogueHealth: CatalogueHealthState;
  catalogueBrowseable: boolean;
  lastCatalogueRefresh: string | null;
  probeLatencyMs: number | null;
  failureCategory: CatalogueFailureCategory | null;
}

const PROBE_CACHE_MS = 5_000;
let cachedProbe: {
  expires: number;
  value: Pick<StorefrontStatus, "state" | "configured" | "connected" | "probeLatencyMs">;
} | null = null;

export function resetStorefrontStatusCache() {
  cachedProbe = null;
}

function status(
  state: StorefrontConnectionState,
  extras: Partial<StorefrontStatus> = {},
): StorefrontStatus {
  const catalogueAvailable = state === "connected";
  return {
    configured: state !== "not_configured",
    connected: state === "connected",
    catalogueAvailable,
    state,
    catalogueHealth: catalogueAvailable ? "healthy" : state === "not_configured" ? "not_configured" : "unavailable",
    catalogueBrowseable: catalogueAvailable,
    lastCatalogueRefresh: null,
    probeLatencyMs: null,
    failureCategory: null,
    ...extras,
  };
}

function classifyConnection(error: unknown): StorefrontConnectionState {
  if (error instanceof BomiStorefrontError) {
    if (error.status === 401 || error.code === "storefront_unauthorized") {
      return "authentication_failed";
    }
    if (
      error.status === 404 ||
      error.code === "storefront_not_published" ||
      error.code === "storefront_not_found"
    ) {
      return "storefront_unavailable";
    }
  }
  return "temporarily_unavailable";
}

/** Safe operational summary for operators and client routing. No secrets or upstream bodies. */
export async function diagnoseStorefrontConnection(
  env: Record<string, string | undefined> = process.env,
): Promise<StorefrontStatus> {
  if (!bomiStorefrontConfigured(env) || !readBomiStorefrontConfig(env)) {
    return status("not_configured", { configured: false });
  }

  const cacheMeta = readCatalogueCacheMeta();
  const started = Date.now();

  try {
    const browse = await loadBrowsableMappedCatalogue();
    const refreshedIso = browse.refreshedAt
    ? new Date(browse.refreshedAt).toISOString()
    : cacheMeta.refreshedAt
      ? new Date(cacheMeta.refreshedAt).toISOString()
      : null;
    if (browse.mode === "healthy") {
      return status("connected", {
        catalogueAvailable: true,
        catalogueHealth: "healthy",
        catalogueBrowseable: true,
        lastCatalogueRefresh: refreshedIso,
        probeLatencyMs: Date.now() - started,
        failureCategory: null,
      });
    }
    return status("temporarily_unavailable", {
      configured: true,
      connected: false,
      catalogueAvailable: false,
      catalogueHealth: "degraded",
      catalogueBrowseable: true,
      lastCatalogueRefresh: refreshedIso,
      probeLatencyMs: Date.now() - started,
      failureCategory: browse.failureCategory ?? null,
    });
  } catch (error) {
    const connectionState = classifyConnection(error);
    if (cacheMeta.hasCache && cacheMeta.refreshedAt) {
      return status(connectionState === "temporarily_unavailable" ? "temporarily_unavailable" : connectionState, {
        connected: false,
        catalogueAvailable: false,
        catalogueHealth: "degraded",
        catalogueBrowseable: true,
        lastCatalogueRefresh: new Date(cacheMeta.refreshedAt).toISOString(),
        probeLatencyMs: Date.now() - started,
        failureCategory:
          error instanceof BomiStorefrontError
            ? error.status >= 500
              ? "upstream_5xx"
              : "upstream_4xx"
            : "unknown",
      });
    }
    const probe = await probeStorefrontCatalogue(env);
    return status(probe.state, {
      configured: true,
      connected: probe.connected,
      catalogueAvailable: false,
      catalogueHealth: "unavailable",
      catalogueBrowseable: false,
      probeLatencyMs: probe.probeLatencyMs ?? Date.now() - started,
      failureCategory:
        error instanceof BomiStorefrontError
          ? error.status >= 500
            ? "upstream_5xx"
            : "upstream_4xx"
          : connectionState === "temporarily_unavailable"
            ? "upstream_5xx"
            : "unknown",
    });
  }
}

/** Lightweight signed probe (catalogue page 1) for quick health checks without full pagination. */
export async function probeStorefrontCatalogue(
  env: Record<string, string | undefined> = process.env,
): Promise<Pick<StorefrontStatus, "state" | "configured" | "connected" | "probeLatencyMs">> {
  if (!bomiStorefrontConfigured(env)) {
    return { configured: false, connected: false, state: "not_configured", probeLatencyMs: null };
  }
  if (cachedProbe && cachedProbe.expires > Date.now() && env === process.env) {
    return { ...cachedProbe.value, probeLatencyMs: cachedProbe.value.probeLatencyMs };
  }
  const started = Date.now();
  try {
    await requestBomiStorefront("/api/v1/storefront/catalogue?limit=1&offset=0", {
      timeoutMs: 8_000,
    });
    const value = {
      configured: true,
      connected: true,
      state: "connected" as const,
      probeLatencyMs: Date.now() - started,
    };
    if (env === process.env) cachedProbe = { expires: Date.now() + PROBE_CACHE_MS, value };
    return value;
  } catch (error) {
    const state = classifyConnection(error);
    const value = {
      configured: true,
      connected: false,
      state,
      probeLatencyMs: Date.now() - started,
    };
    if (env === process.env) cachedProbe = { expires: Date.now() + PROBE_CACHE_MS, value };
    return value;
  }
}