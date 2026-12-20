import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import {
  PolicyDraftPage,
  type PolicyDraftSection,
} from "@/components/layout/policy-draft-page";
import { DemoDataResetPanel } from "@/components/layout/demo-data-reset-panel";
import { serverServices } from "@/services/server";
import { bomiStorefrontConfigured } from "@/services/bomi/config";

export const metadata: Metadata = pageMetadata({
  title: "Privacy notice (Draft)",
    description:
    "Unapproved privacy-notice structure for D Sams Oven & Table awaiting business-owner review.",
  path: "/privacy",
  noIndex: true,
});

export default async function PrivacyPage() {
  const business = await serverServices.businessInfo.getBusinessInfo();

  const sections: PolicyDraftSection[] = [
    {
      id: "data-controller",
      title: "Who controls customer data",
      summary:
        bomiStorefrontConfigured()
          ? "This website is connected for catalogue and guest ordering. The approved privacy notice is still awaiting business confirmation."
          : "This site currently runs as a standalone frontend demonstration with no backend transmission, no customer accounts, and no analytics cookies.",
      ownerDecisions: [
        `Confirm the legal business entity name and address (${business.locationDisplay}).`,
        `Confirm the privacy contact email (currently ${business.emailDisplay}) and any Data Protection Officer details under NDPA.`,
      ],
    },
    {
      id: "data-collected",
      title: "Personal data collected when live",
      summary:
        bomiStorefrontConfigured()
          ? "Guest checkout can transmit order details to the business after publication. The exact fields and consent wording still require owner approval."
          : "Today, checkout, enquiry, and career inputs stay only in browser localStorage for up to 7 days. Once connected to BOMI, submitted details will be transmitted to the business.",
      ownerDecisions: [
        "Approve exact fields collected at checkout, enquiries, and job applications.",
        "Confirm lawful basis, consent wording, and whether optional customer accounts or analytics will be enabled.",
      ],
    },
    {
      id: "sharing-and-retention",
      title: "Processors, retention & deletion",
      summary:
        "No third-party payment processor, CRM, or analytics script is connected in this preview.",
      ownerDecisions: [
        "List approved processors (e.g., BOMI platform, hosting, chosen payment provider, email/SMS provider).",
        "Define retention windows for orders, enquiries, and unsuccessful job applications, plus how customers request deletion.",
      ],
    },
    {
      id: "cookies-and-storage",
      title: "Cookies & browser storage",
      summary:
        bomiStorefrontConfigured()
          ? "This website can keep a cart in the browser. Approved cookie and retention wording still requires business confirmation."
          : "The demonstration uses localStorage keys only (dsams-demo-cart-*, dsams-demo-orders, dsams-demo-enquiries, dsams-demo-job-applications) with a 7-day automatic expiry.",
      ownerDecisions: [
        "Approve final essential cookie/session notice when BOMI cart or checkout sessions are introduced.",
        "Approve cookie consent banner wording if analytics or marketing tags are added.",
      ],
    },
  ];

  return (
    <PolicyDraftPage
      eyebrow="Draft policy structure"
      title="Privacy notice"
      intro="A structural placeholder showing what will be disclosed to guests and job applicants once live data transmission and BOMI integration are approved."
      verifiedScope="No legal policy has been approved or published here. This page is excluded from search indexing (noindex) and makes no legal claims."
      sections={sections}
    >
      <DemoDataResetPanel />
    </PolicyDraftPage>
  );
}
