import type { Metadata } from "next";
import { PolicyReviewPage } from "@/components/layout/policy-review-page";
import { PublishedPolicyPage } from "@/components/layout/published-policy-page";
import {
  loadPublishedWebsitePolicy,
  loadReviewWebsitePolicy,
  websitePolicyMetadata,
} from "@/lib/website-policy";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return websitePolicyMetadata("privacy");
}

export default async function PrivacyPage() {
  const published = await loadPublishedWebsitePolicy("privacy");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Privacy notice" />;
  }
  const review = await loadReviewWebsitePolicy("privacy");
  return <PolicyReviewPage pathLabel="Privacy notice" policy={review} />;
}
