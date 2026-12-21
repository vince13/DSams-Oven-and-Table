import type { Metadata } from "next";
import {
  PolicyDraftPage,
  type PolicyDraftSection,
} from "@/components/layout/policy-draft-page";
import { PublishedPolicyPage } from "@/components/layout/published-policy-page";
import { DemoDataResetPanel } from "@/components/layout/demo-data-reset-panel";
import { serverServices } from "@/services/server";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { loadPublishedWebsitePolicy, websitePolicyMetadata } from "@/lib/website-policy";

export async function generateMetadata(): Promise<Metadata> {
  return websitePolicyMetadata("privacy");
}

export default async function PrivacyPage() {
  const published = await loadPublishedWebsitePolicy("privacy");
  if (published) {
    return <PublishedPolicyPage policy={published} pathLabel="Privacy notice" />;
  }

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
          ? "Guest checkout can transmit order details to the business after publication. Careers applications are received by D Sams and recorded in BOMI for authorised recruitment review. Applicant wording is on the careers privacy notice and still requires owner and legal approval."
          : "Checkout and enquiry inputs may still use browser storage. Careers applications are received through the website and recorded for D Sams recruitment review. Applicant wording is on the careers privacy notice and still requires owner approval.",
      ownerDecisions: [
        "Approve exact fields collected at checkout, enquiries, and job applications.",
        "Confirm lawful basis, consent wording, and whether optional customer accounts or analytics will be enabled.",
      ],
    },
    {
      id: "sharing-and-retention",
      title: "Processors, retention & deletion",
      summary: bomiStorefrontConfigured()
        ? "No third-party payment processor or analytics script is connected. Recruitment records are processed in BOMI for authorised D Sams administrators. Approved processor and retention wording still requires owner review."
        : "No third-party payment processor, CRM, or analytics script is connected in this preview.",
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
          : "Browser storage may still be used for cart, checkout and enquiry drafts. Careers applications are not stored in the browser as the recruitment record.",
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
      intro="A draft notice showing what will be disclosed to guests and job applicants. The careers applicant privacy notice is prepared separately and still requires owner and legal approval."
      verifiedScope="No legal policy has been approved or published here. This page is excluded from search indexing (noindex) and makes no legal claims."
      sections={sections}
    >
      <DemoDataResetPanel />
    </PolicyDraftPage>
  );
}
