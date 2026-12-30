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

/** Configured means BOMI credentials are present and the site should use connected BFF routes. */
export function storefrontIsConfigured(payload: StorefrontStatusPayload | null | undefined): boolean {
  if (!payload) return false;
  if (payload.state === "not_configured" || payload.configured === false) return false;
  return payload.configured === true || payload.connected === true;
}
