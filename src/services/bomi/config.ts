export interface BomiStorefrontConfig {
  apiUrl: string;
  keyPrefix: string;
  signingSecret: string;
  mediaBaseUrl: string | null;
}

export function readBomiStorefrontConfig(
  env: Record<string, string | undefined> = process.env,
): BomiStorefrontConfig | null {
  const apiUrl = env.BOMI_API_URL?.trim().replace(/\/+$/, "");
  const keyPrefix = env.BOMI_STOREFRONT_KEY_PREFIX?.trim();
  const signingSecret = env.BOMI_STOREFRONT_SIGNING_SECRET?.trim();
  if (!apiUrl || !keyPrefix || !signingSecret) return null;
  return {
    apiUrl,
    keyPrefix,
    signingSecret,
    mediaBaseUrl: env.BOMI_PUBLIC_MEDIA_BASE_URL?.trim().replace(/\/+$/, "") || null,
  };
}

export function bomiStorefrontConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (env.STOREFRONT_QA_DEMO === "1") return false;
  return readBomiStorefrontConfig(env) !== null;
}
