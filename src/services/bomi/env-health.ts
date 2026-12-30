/** Detects documentation placeholders left in env files (not real credentials). */
export function envValueLooksLikePlaceholder(value: string | undefined): boolean {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return true;
  if (/^<[^>]+>$/.test(trimmed)) return true;
  if (/^(changeme|replace-?me|your[-_]?secret|issued-secret|example\.test)$/i.test(trimmed)) return true;
  return false;
}

export function storefrontEnvDiagnostics(env: Record<string, string | undefined> = process.env): {
  configured: boolean;
  placeholderSecret: boolean;
  placeholderKeyPrefix: boolean;
  placeholderApiUrl: boolean;
} {
  const apiUrl = env.BOMI_API_URL?.trim() ?? "";
  const keyPrefix = env.BOMI_STOREFRONT_KEY_PREFIX?.trim() ?? "";
  const signingSecret = env.BOMI_STOREFRONT_SIGNING_SECRET?.trim() ?? "";
  const placeholderSecret = envValueLooksLikePlaceholder(signingSecret);
  const placeholderKeyPrefix =
    envValueLooksLikePlaceholder(keyPrefix) || !/^sf_[a-f0-9]{16}$/.test(keyPrefix);
  const placeholderApiUrl = !apiUrl || !/^https?:\/\//i.test(apiUrl);
  const configured = Boolean(
    apiUrl && keyPrefix && signingSecret && !placeholderSecret && !placeholderKeyPrefix && !placeholderApiUrl,
  );
  return { configured, placeholderSecret, placeholderKeyPrefix, placeholderApiUrl };
}