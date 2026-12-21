import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import {
  loadStorefrontSiteContent,
  type PublishedWebsitePolicy,
  type WebsitePolicyKey,
} from "@/services/bomi/site-content";

const DRAFT_META: Record<
  WebsitePolicyKey,
  { title: string; description: string; path: string }
> = {
  privacy: {
    title: "Privacy notice (Draft)",
    description:
      "Unapproved privacy-notice structure for D Sams Oven & Table awaiting business-owner review.",
    path: "/privacy",
  },
  terms: {
    title: "Terms of use (Draft)",
    description:
      "Unapproved terms-of-use structure for D Sams Oven & Table awaiting business-owner review.",
    path: "/terms",
  },
  returns: {
    title: "Refunds & cancellations (Draft)",
    description:
      "Unapproved refunds and cancellations policy structure for D Sams Oven & Table awaiting owner approval.",
    path: "/refunds",
  },
  allergens: {
    title: "Allergens & dietary guidance (Draft)",
    description:
      "Unapproved allergen and dietary disclosure structure for D Sams Oven & Table. No ingredient or allergen-free claims are made in this demo.",
    path: "/allergens",
  },
};

export async function loadPublishedWebsitePolicy(
  key: WebsitePolicyKey,
): Promise<PublishedWebsitePolicy | null> {
  const content = await loadStorefrontSiteContent();
  return content.websitePolicies[key] ?? null;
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
