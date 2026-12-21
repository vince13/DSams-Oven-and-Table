import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { WEBSITE_POLICY_DRAFTS } from "@/lib/website-policy-drafts";
import {
  loadStorefrontSiteContent,
  type PublishedWebsitePolicy,
  type ReviewWebsitePolicy,
  type WebsitePolicyKey,
} from "@/services/bomi/site-content";

const DRAFT_META: Record<
  WebsitePolicyKey,
  { title: string; description: string; path: string }
> = {
  privacy: {
    title: "Privacy notice (Draft)",
    description:
      "Draft privacy notice for D Sams Oven & Table, prepared for owner review and not yet approved.",
    path: "/privacy",
  },
  terms: {
    title: "Terms of use (Draft)",
    description:
      "Draft terms of use for D Sams Oven & Table, prepared for owner review and not yet approved.",
    path: "/terms",
  },
  returns: {
    title: "Refunds and cancellations (Draft)",
    description:
      "Draft refunds and cancellations policy for D Sams Oven & Table, prepared for owner review.",
    path: "/refunds",
  },
  allergens: {
    title: "Allergens and dietary guidance (Draft)",
    description:
      "Draft allergen and dietary guidance for D Sams Oven & Table. No product is described as allergen-free.",
    path: "/allergens",
  },
};

export async function loadPublishedWebsitePolicy(
  key: WebsitePolicyKey,
): Promise<PublishedWebsitePolicy | null> {
  const content = await loadStorefrontSiteContent();
  return content.websitePolicies[key] ?? null;
}

export async function loadReviewWebsitePolicy(key: WebsitePolicyKey): Promise<{
  title: string;
  body: string;
  version: string;
  updatedAt: string;
  intro: string;
}> {
  const content = await loadStorefrontSiteContent();
  const saved = content.websitePolicyReviews[key];
  const fallback = WEBSITE_POLICY_DRAFTS[key];
  if (saved) {
    return {
      title: saved.title,
      body: saved.body,
      version: saved.version,
      updatedAt: saved.updatedAt || fallback.updatedAt,
      intro: fallback.intro,
    };
  }
  return {
    title: fallback.title,
    body: fallback.body,
    version: fallback.version,
    updatedAt: fallback.updatedAt,
    intro: fallback.intro,
  };
}

export async function websitePolicyMetadata(key: WebsitePolicyKey): Promise<Metadata> {
  const published = await loadPublishedWebsitePolicy(key);
  const draft = DRAFT_META[key];
  if (!published) {
    return pageMetadata({
      title: draft.title,
      description: draft.description,
      path: draft.path,
      noIndex: true,
    });
  }
  return pageMetadata({
    title: published.title,
    description: published.body.replace(/\s+/g, " ").slice(0, 160),
    path: draft.path,
    noIndex: false,
  });
}

export type { ReviewWebsitePolicy };
