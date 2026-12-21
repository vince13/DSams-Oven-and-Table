import type { Metadata } from "next";
import {
  PolicyDraftPage,
  type PolicyDraftSection,
} from "@/components/layout/policy-draft-page";
import { PublishedPolicyPage } from "@/components/layout/published-policy-page";
import { serverServices } from "@/services/server";
import { loadPublishedWebsitePolicy, websitePolicyMetadata } from "@/lib/website-policy";

export async function generateMetadata(): Promise<Metadata> {
  return websitePolicyMetadata("allergens");
}

export default async function AllergensPage() {
  const published = await loadPublishedWebsitePolicy("allergens");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Allergens & dietary guidance" />;
  }

  const business = await serverServices.businessInfo.getBusinessInfo();

  const sections: PolicyDraftSection[] = [
    {
      id: "no-unverified-claims",
      title: "Current allergen status",
      summary:
        "No product description, variation, or photo in this preview asserts confirmed ingredients, allergen presence, or allergen-free preparation.",
      ownerDecisions: [
        "Confirm complete ingredient lists and major allergen flags (gluten/wheat, eggs, dairy, nuts, soy, sesame, fish/shellfish) per product in BOMI.",
      ],
    },
    {
      id: "shared-kitchen-notice",
      title: "Shared bakery & kitchen environment",
      summary:
        "Because bread, cakes, and restaurant dishes are prepared under one roof, cross-contact risks must be stated accurately by kitchen leadership.",
      ownerDecisions: [
        "Approve accurate cross-contamination wording for wheat/gluten, nuts, dairy, eggs, and seafood.",
        "Confirm whether any dedicated allergen-free preparation is offered or explicitly excluded.",
      ],
    },
    {
      id: "pre-order-verification",
      title: "Guest allergy enquiries before ordering",
      summary:
        "Guests with severe allergies will need a clear, reliable route to confirm ingredients before placing an order.",
      ownerDecisions: [
        `Confirm direct kitchen/staff contact process (${business.phoneDisplay} / ${business.emailDisplay}) for allergy verification prior to ordering.`,
        "Decide how dietary labels (vegetarian, halal, nut-free, etc.) will be governed inside BOMI.",
      ],
    },
  ];

  return (
    <PolicyDraftPage
      eyebrow="Draft policy structure"
      title="Allergens & dietary guidance"
      intro="A safety disclosure structure awaiting verified kitchen recipes, ingredient matrices, and cross-contamination guidance from D Sams Oven & Table."
      verifiedScope="Do not infer allergens, ingredients, or dietary suitability from unpublished catalogue names or photographs (noindex)."
      sections={sections}
    />
  );
}
