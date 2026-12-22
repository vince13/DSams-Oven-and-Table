import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { requestBomiStorefront } from "@/services/bomi/client";

/** Fallback when BOMI status is unavailable. Keep aligned with BOMI recruitment settings. */
export const CAREERS_PRIVACY_NOTICE_VERSION_FALLBACK = "1.0";

export async function careersPrivacyNoticeVersion(): Promise<string> {
  if (!bomiStorefrontConfigured()) {
    return (
      process.env.BOMI_RECRUITMENT_PRIVACY_NOTICE_VERSION?.trim() ||
      CAREERS_PRIVACY_NOTICE_VERSION_FALLBACK
    );
  }
  try {
    const status = await requestBomiStorefront<{ privacyNoticeVersion?: string }>(
      "/api/v1/storefront/recruitment/status",
      { timeoutMs: 10_000 },
    );
    const fromBomi = status.privacyNoticeVersion?.trim();
    if (fromBomi) return fromBomi;
  } catch {
    // fall through
  }
  return (
    process.env.BOMI_RECRUITMENT_PRIVACY_NOTICE_VERSION?.trim() ||
    CAREERS_PRIVACY_NOTICE_VERSION_FALLBACK
  );
}

export const CAREERS_PRIVACY_NOTICE = {
  title: "Applicant privacy notice",
  status:
    "This notice explains how D Sams Oven & Table handles careers applications. The owner has approved this wording for the careers website. Update the notice text in the site repository (see below) and keep the notice version in BOMI in step when you publish changes.",
  assumptions: [
    "The recruiting business is D Sams Oven & Table as named on this website.",
    "Privacy requests may be sent using the published D Sams contact details until a dedicated recruitment contact is introduced.",
  ],
  sections: [
    {
      title: "Who is recruiting and why this notice exists",
      body: "D Sams Oven & Table uses this careers website to receive applications for published vacancies. The purpose of collection is recruitment: to consider an applicant for a listed role, contact the applicant about that application, and keep a reviewable recruitment record. Customer orders, website enquiries and the general website privacy notice are separate. The general notice is at https://dsamsovenandtable.com/privacy and does not replace this applicant notice.",
    },
    {
      title: "Information collected and why it is required",
      body: "The application form asks for full name, email address, phone number, location, relevant experience, availability, the vacancy applied for, a short statement of interest, and a CV file (PDF or Word). Current or most recent role and a portfolio or online CV link may also be provided. These details are required so D Sams can identify the applicant, assess suitability for the selected vacancy, contact the applicant, and keep an auditable record of the application. You may optionally confirm that you have read this notice; applying does not require that checkbox.",
    },
    {
      title: "How CVs and supporting documents are handled",
      body: "CVs and supporting documents are stored privately for the related application. They are not published on the website and are not given a permanent public web address. Authorised recruitment reviewers open them through BOMI using short-lived access. Documents are checked for file type and size before they are stored.",
    },
    {
      title: "Who can access applications",
      body: "Access is limited to authorised D Sams administrators who hold recruitment permissions for this business. The public website can confirm that a submission was received by showing an application reference. That reference is not a way to open another person’s application or CV.",
    },
    {
      title: "Retention and deletion",
      body: "While an application is active, the application record and any uploaded CV are kept so the vacancy can be reviewed. If an application is withdrawn or rejected, uploaded CVs and supporting documents are deleted from private storage. Remaining unsuccessful application details are kept for a limited period for recruitment audit, then deleted unless a longer period is required and documented. Hired applications stay in recruitment until separate workforce onboarding is authorised, if that takes place.",
    },
    {
      title: "Applicant rights and privacy requests",
      body: "An applicant may ask D Sams to confirm whether an application is held, correct inaccurate details, or delete application information, subject to any record-keeping required by law or by documented retention decisions. Requests can be sent to hello@dsamsovenandtable.com or 070 483 11757.",
    },
    {
      title: "Submitting an application is not being hired",
      body: "Sending an application records a candidate submission for recruitment review. It does not create a staff account, employment record, invitation, team assignment or login.",
    },
    {
      title: "Infrastructure used to receive and store applications",
      body: "The careers website sends applications to BOMI, the recruitment system used by authorised D Sams administrators. Application records are stored in BOMI’s hosted database. CVs are stored in private object storage and are retrieved only through authorised, short-lived access.",
    },
  ],
} as const;

/** Where owners and developers edit applicant notice wording (this website repo). */
export const CAREERS_PRIVACY_NOTICE_SOURCE =
  "DSams Oven & Table/src/lib/careers-privacy.ts (sections and status text) and src/app/careers/privacy/page.tsx (page layout).";

/** Where the live notice version for applications is configured in BOMI (must match after you change wording). */
export const CAREERS_PRIVACY_NOTICE_VERSION_BOMI =
  "BOMI → Management → Recruitment → Vacancies → Careers website → Applicant privacy notice version. Same field on Storefront → Careers.";