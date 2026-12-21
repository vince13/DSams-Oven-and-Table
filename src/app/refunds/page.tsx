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
  return websitePolicyMetadata("returns");
}

export default async function RefundsPage() {
  const published = await loadPublishedWebsitePolicy("returns");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Refunds and cancellations" />;
  }
  const review = await loadReviewWebsitePolicy("returns");
  return <PolicyReviewPage pathLabel="Refunds and cancellations" policy={review} />;
}
