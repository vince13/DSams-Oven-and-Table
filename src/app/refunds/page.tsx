import type { Metadata } from "next";
import {
  PolicyDraftPage,
  type PolicyDraftSection,
} from "@/components/layout/policy-draft-page";
import { PublishedPolicyPage } from "@/components/layout/published-policy-page";
import { serverServices } from "@/services/server";
import { loadPublishedWebsitePolicy, websitePolicyMetadata } from "@/lib/website-policy";

export async function generateMetadata(): Promise<Metadata> {
  return websitePolicyMetadata("returns");
}

export default async function RefundsPage() {
  const published = await loadPublishedWebsitePolicy("returns");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Refunds & cancellations" />;
  }

  const business = await serverServices.businessInfo.getBusinessInfo();

  const sections: PolicyDraftSection[] = [
    {
      id: "ready-meals-and-bread",
      title: "Fresh food, bread & perishable items",
      summary:
        "Perishable bakery and restaurant items require clear cancellation cut-off rules before preparation begins.",
      ownerDecisions: [
        "Define the exact window (if any) in which a standard restaurant or bread order may be cancelled or amended.",
        "Confirm how spoiled, missing, or incorrect items are verified and resolved.",
      ],
    },
    {
      id: "custom-cakes-and-catering",
      title: "Custom cakes & event catering",
      summary:
        "Bespoke orders involve dedicated ingredients, labour, and booking slots that need explicit deposit and rescheduling rules.",
      ownerDecisions: [
        "Set notice periods for full refund, partial refund, or date reschedule on custom cake and catering bookings.",
        "Clarify non-refundable deposit terms once production or custom sourcing begins.",
      ],
    },
    {
      id: "payment-refund-timelines",
      title: "Payment provider & refund timelines",
      summary:
        "No payment gateway is connected yet. Once a payment provider (such as Moniepoint) is integrated with BOMI, refund timelines must match settlement rules.",
      ownerDecisions: [
        "Confirm chosen payment provider, settlement/reversal timeframes (business days), and failed-transaction handling.",
        `Confirm customer support contact details (${business.phoneDisplay} / ${business.emailDisplay}) for order issues.`,
      ],
    },
  ];

  return (
    <PolicyDraftPage
      eyebrow="Draft policy structure"
      title="Refunds & cancellations"
      intro="A checklist of cancellation, replacement, and refund rules that must be confirmed by the business owner before payments are enabled."
      verifiedScope="Payment is not taken on this website and no refund policy is currently in force (noindex)."
      sections={sections}
    />
  );
}
