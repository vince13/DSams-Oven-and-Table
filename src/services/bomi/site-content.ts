import { bomiStorefrontConfigured } from "./config";
import { requestBomiStorefront } from "./client";

export const WEBSITE_POLICY_KEYS = ["privacy", "terms", "returns", "allergens"] as const;
export type WebsitePolicyKey = (typeof WEBSITE_POLICY_KEYS)[number];

export interface PublishedWebsitePolicy {
  title: string;
  body: string;
  status: "published";
  version: string;
  publishedAt: string;
}

export interface StorefrontSiteContent {
  openingHoursNote: string;
  websitePolicies: Partial<Record<WebsitePolicyKey, PublishedWebsitePolicy>>;
}

const EMPTY: StorefrontSiteContent = { openingHoursNote: "", websitePolicies: {} };

export function hoursAreConfirmed(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && !/hours to be confirmed/i.test(trimmed);
}

export async function loadStorefrontSiteContent(): Promise<StorefrontSiteContent> {
  if (!bomiStorefrontConfigured()) return EMPTY;
  try {
    const payload = await requestBomiStorefront<unknown>("/api/v1/storefront/site-content", {
      timeoutMs: 8_000,
    });
    return normalizeSiteContent(payload);
  } catch {
    return EMPTY;
  }
}

export function normalizeSiteContent(value: unknown): StorefrontSiteContent {
  const row = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  const policiesRaw =
    row.websitePolicies && typeof row.websitePolicies === "object" && !Array.isArray(row.websitePolicies)
      ? (row.websitePolicies as Record<string, unknown>)
      : {};
  const websitePolicies: StorefrontSiteContent["websitePolicies"] = {};
  for (const key of WEBSITE_POLICY_KEYS) {
    const policy = publishedPolicy(policiesRaw[key]);
    if (policy) websitePolicies[key] = policy;
  }
  return {
    openingHoursNote: typeof row.openingHoursNote === "string" ? row.openingHoursNote.trim() : "",
    websitePolicies,
  };
}

function publishedPolicy(value: unknown): PublishedWebsitePolicy | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const body = typeof row.body === "string" ? row.body.trim() : "";
  const title = typeof row.title === "string" ? row.title.trim() : "";
  if (row.status !== "published" || body.length < 80 || !title) return null;
  return {
    title,
    body,
    status: "published",
    version: typeof row.version === "string" && row.version.trim() ? row.version.trim() : "1.0",
    publishedAt: typeof row.publishedAt === "string" ? row.publishedAt : "",
  };
}
