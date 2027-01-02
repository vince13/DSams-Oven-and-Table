import { readBomiStorefrontConfig } from "./config";
import { signStorefrontRequest } from "./sign";

export class BomiStorefrontError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "BomiStorefrontError";
    this.status = status;
    this.code = code;
  }
}

export async function requestBomiStorefront<T>(
  path: string,
  options: {
    method?: "GET" | "POST";
    body?: unknown;
    idempotencyKey?: string;
    guestToken?: string;
    timeoutMs?: number;
  } = {},
): Promise<T> {
  const config = readBomiStorefrontConfig();
  if (!config) {
    throw new BomiStorefrontError(503, "storefront_not_configured", "This website is not connected to BOMI yet.");
  }
  const method = options.method ?? "GET";
  const signedBody =
    options.body && typeof options.body === "object" && !Array.isArray(options.body)
      ? Object.fromEntries(
          Object.entries(options.body as Record<string, unknown>).filter(([, value]) => value !== undefined),
        )
      : options.body;
  const signed = signStorefrontRequest({
    keyPrefix: config.keyPrefix,
    signingSecret: config.signingSecret,
    method,
    path,
    body: signedBody,
  });
  const headers: Record<string, string> = {
    accept: "application/json",
    ...signed.headers,
  };
  if (options.idempotencyKey) headers["idempotency-key"] = options.idempotencyKey;
  if (options.guestToken) headers["x-guest-token"] = options.guestToken;
  let body: string | undefined;
  if (method === "POST") {
    headers["content-type"] = "application/json";
    body = JSON.stringify(signedBody ?? {});
  }
  const response = await fetch(`${config.apiUrl}${path}`, {
    method,
    headers,
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(options.timeoutMs ?? 45_000),
  });
  const payload = (await response.json().catch(() => null)) as
    | { code?: string; message?: string }
    | T
    | null;
  if (!response.ok) {
    const error = payload && typeof payload === "object" ? payload : {};
    throw new BomiStorefrontError(
      response.status,
      "code" in error && typeof error.code === "string" ? error.code : "upstream_rejected",
      "message" in error && typeof error.message === "string"
        ? error.message
        : "The storefront request could not be completed.",
    );
  }
  return payload as T;
}


/** Server-only signed binary read (private media proxied through the D Sams BFF). */
export async function requestBomiStorefrontBinary(
  path: string,
  options: { timeoutMs?: number; maxBytes?: number } = {},
): Promise<{ bytes: Uint8Array; contentType: string | null }> {
  const config = readBomiStorefrontConfig();
  if (!config) {
    throw new BomiStorefrontError(503, "storefront_not_configured", "This website is not connected to BOMI yet.");
  }
  const signed = signStorefrontRequest({
    keyPrefix: config.keyPrefix,
    signingSecret: config.signingSecret,
    method: "GET",
    path,
    body: null,
  });
  const response = await fetch(`${config.apiUrl}${path}`, {
    method: "GET",
    headers: { accept: "image/*", ...signed.headers },
    cache: "no-store",
    signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { code?: string; message?: string } | null;
    throw new BomiStorefrontError(
      response.status,
      payload && typeof payload.code === "string" ? payload.code : "upstream_rejected",
      payload && typeof payload.message === "string"
        ? payload.message
        : "The media request could not be completed.",
    );
  }
  const maxBytes = options.maxBytes ?? 30 * 1024 * 1024;
  const declaredLength = Number(response.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new BomiStorefrontError(502, "media_too_large", "The media response was too large.");
  }
  const buffer = new Uint8Array(await response.arrayBuffer());
  if (buffer.byteLength === 0 || buffer.byteLength > maxBytes) {
    throw new BomiStorefrontError(502, "invalid_media_response", "The media response was not valid.");
  }
  return { bytes: buffer, contentType: response.headers.get("content-type") };
}
