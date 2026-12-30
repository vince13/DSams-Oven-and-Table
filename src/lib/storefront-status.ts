export type StorefrontConnectionState =
  | "not_configured"
  | "authentication_failed"
  | "storefront_unavailable"
  | "connected"
  | "temporarily_unavailable";

export type CatalogueHealthState = "healthy" | "degraded" | "unavailable" | "not_configured";

export interface StorefrontStatusPayload {
  configured?: boolean;
  connected?: boolean;
  catalogueAvailable?: boolean;
  catalogueHealth?: CatalogueHealthState;
  catalogueBrowseable?: boolean;
  lastCatalogueRefresh?: string | null;
  probeLatencyMs?: number | null;
  failureCategory?: string | null;
  state?: StorefrontConnectionState | string;
}

/** Configured means BOMI credentials are present. Demo catalogue is used only when this is false. */
export function storefrontIsConfigured(payload: StorefrontStatusPayload | null | undefined): boolean {
  if (!payload) return false;
  if (payload.configured === true) return true;
  if (typeof payload.state === "string" && payload.state !== "not_configured") return true;
  return payload.connected === true;
}
