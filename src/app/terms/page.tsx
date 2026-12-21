import type { Metadata } from "next";
import {
  PolicyDraftPage,
  type PolicyDraftSection,
} from "@/components/layout/policy-draft-page";
import { PublishedPolicyPage } from "@/components/layout/published-policy-page";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { loadPublishedWebsitePolicy, websitePolicyMetadata } from "@/lib/website-policy";

export async function generateMetadata(): Promise<Metadata> {
  return websitePolicyMetadata("terms");
}

const sections: PolicyDraftSection[] = [
  {
    id: "scope-and-demo-status",
    title: "Website use & ordering eligibility",
    summary:
      bomiStorefrontConfigured()
        ? "Online ordering is not open until the catalogue and customer terms are approved and the storefront is published. Payment is not taken on this website."
        : "At present, no real orders, quotes, bookings, or payments are accepted through this frontend demonstration.",
    ownerDecisions: [
      "Confirm legal entity details, age/eligibility rules, and acceptable-use terms.",
      "Clarify when an online order becomes accepted by D Sams (e.g., BOMI confirmation and payment settlement).",
    ],
  },
  {
    id: "pricing-and-availability",
    title: "Pricing, availability & bespoke orders",
    summary:
      bomiStorefrontConfigured()
        ? "Prices and availability appear only after they are approved and the storefront catalogue is published."
        : "All displayed prices (in NGN) and availability labels are illustrative sample values until synced with BOMI.",
    ownerDecisions: [
      "Confirm pricing authority, VAT/service-charge treatment, and how out-of-stock substitutions are handled.",
      "Define deposit, lead-time, and approval terms for bespoke celebration cakes and catering enquiries.",
    ],
  },
  {
    id: "fulfilment-and-delivery",
    title: "Collection & local delivery rules",
    summary:
      bomiStorefrontConfigured()
        ? "Collection and delivery options appear at checkout only after they are approved and published."
        : "Collection and flat-rate local delivery options shown at checkout are sample configurations only.",
    ownerDecisions: [
      "Approve exact delivery zones, fees, minimum order amounts, cut-off times, and collection ID/verification rules.",
      "Define responsibilities if a recipient is unavailable at the delivery address.",
    ],
  },
  {
    id: "governing-law",
    title: "Intellectual property & governing law",
    summary:
      "Photography and editorial copy remain subject to owner approval and licence verification before commercial launch.",
    ownerDecisions: [
      "Confirm trademark/brand ownership wording and applicable Nigerian governing law / dispute resolution terms.",
    ],
  },
];

export default async function TermsPage() {
  const published = await loadPublishedWebsitePolicy("terms");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Terms of use" />;
  }
  return (
    <PolicyDraftPage
      eyebrow="Draft policy structure"
      title="Terms of use"
      intro="A structured outline of commercial and website terms requiring review and approval by D Sams Oven & Table before live trading."
      verifiedScope="This page is an unapproved structural outline (noindex). No contract of sale or service guarantee is created by this draft."
      sections={sections}
    />
  );
}
