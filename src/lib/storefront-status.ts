export type StorefrontConnectionState =
  | "not_configured"
  | "authentication_failed"
  | "storefront_unavailable"
  | "connected"
  | "temporarily_unavailable";

export interface StorefrontStatusPayload {
  configured?: boolean;
  connected?: boolean;
  catalogueAvailable?: boolean;
  state?: StorefrontConnectionState | string;
}

/** Configured means BOMI credentials are present. Demo catalogue is used only when this is false. */
export function storefrontIsConfigured(payload: StorefrontStatusPayload | null | undefined): boolean {
  if (!payload) return false;
  if (payload.configured === true) return true;
  if (typeof payload.state === "string" && payload.state !== "not_configured") return true;
  return payload.connected === true;
}
