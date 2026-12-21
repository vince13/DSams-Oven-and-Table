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
  return websitePolicyMetadata("terms");
}

export default async function TermsPage() {
  const published = await loadPublishedWebsitePolicy("terms");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Terms of use" />;
  }
  const review = await loadReviewWebsitePolicy("terms");
  return <PolicyReviewPage pathLabel="Terms of use" policy={review} />;
}
