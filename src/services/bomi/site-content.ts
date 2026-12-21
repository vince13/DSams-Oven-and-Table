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

export interface ReviewWebsitePolicy {
  title: string;
  body: string;
  status: "draft" | "review";
  version: string;
  updatedAt: string;
}

export interface StorefrontSiteContent {
  openingHoursNote: string;
  websitePolicies: Partial<Record<WebsitePolicyKey, PublishedWebsitePolicy>>;
  websitePolicyReviews: Partial<Record<WebsitePolicyKey, ReviewWebsitePolicy>>;
}

const EMPTY: StorefrontSiteContent = {
  openingHoursNote: "",
  websitePolicies: {},
  websitePolicyReviews: {},
};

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
  const reviewsRaw =
    row.websitePolicyReviews &&
    typeof row.websitePolicyReviews === "object" &&
    !Array.isArray(row.websitePolicyReviews)
      ? (row.websitePolicyReviews as Record<string, unknown>)
      : policiesRaw;
  const websitePolicies: StorefrontSiteContent["websitePolicies"] = {};
  const websitePolicyReviews: StorefrontSiteContent["websitePolicyReviews"] = {};
  for (const key of WEBSITE_POLICY_KEYS) {
    const policy = publishedPolicy(policiesRaw[key]);
    if (policy) websitePolicies[key] = policy;
    const review = reviewPolicy(reviewsRaw[key]);
    if (review && !policy) websitePolicyReviews[key] = review;
  }
  return {
    openingHoursNote: typeof row.openingHoursNote === "string" ? row.openingHoursNote.trim() : "",
    websitePolicies,
    websitePolicyReviews,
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

function reviewPolicy(value: unknown): ReviewWebsitePolicy | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const body = typeof row.body === "string" ? row.body.trim() : "";
  const title = typeof row.title === "string" ? row.title.trim() : "";
  if ((row.status !== "review" && row.status !== "draft") || body.length < 80 || !title) return null;
  if (/owner input required|draft structure only/i.test(body)) return null;
  return {
    title,
    body,
    status: row.status === "draft" ? "draft" : "review",
    version: typeof row.version === "string" && row.version.trim() ? row.version.trim() : "1.0",
    updatedAt:
      typeof row.updatedAt === "string" && row.updatedAt
        ? row.updatedAt
        : typeof row.publishedAt === "string"
          ? row.publishedAt
          : "",
  };
}
