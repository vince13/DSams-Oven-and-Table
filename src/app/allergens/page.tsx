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
  return websitePolicyMetadata("allergens");
}

export default async function AllergensPage() {
  const published = await loadPublishedWebsitePolicy("allergens");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Allergens and dietary guidance" />;
  }
  const review = await loadReviewWebsitePolicy("allergens");
  return <PolicyReviewPage pathLabel="Allergens and dietary guidance" policy={review} />;
}
