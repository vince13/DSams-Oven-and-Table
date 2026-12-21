/** Applicant-facing careers privacy wording prepared for owner and legal review. Not an approved policy. */
export const CAREERS_PRIVACY_NOTICE_VERSION = "draft-owner-review-63843-2026-12-21";

export const CAREERS_PRIVACY_NOTICE = {
  title: "Applicant privacy notice",
  status:
    "This wording is prepared for D Sams owner and legal review. It is not an approved privacy policy. Owner approval of the final notice, consent wording and retention arrangements is still required before unrestricted public applications open.",
  assumptions: [
    "The recruiting business is identified here as D Sams Oven & Table, the hospitality business named on this website. A separate registered legal-entity name has not been confirmed for this notice.",
    "The published website contact details are proposed as the operational route for privacy requests until the owner confirms a dedicated recruitment or privacy contact.",
    "No statutory compliance claim is made. Applicable law, lawful basis and final retention periods remain owner and legal decisions.",
  ],
  sections: [
    {
      title: "Who is recruiting and why this notice exists",
      body: "D Sams Oven & Table uses this careers website to receive applications for published vacancies. The purpose of collection is recruitment: to consider an applicant for a listed role, contact the applicant about that application, and keep a reviewable recruitment record. This notice explains what is collected, how it is handled, and how an applicant can ask about it. It is currently a draft for owner review. Customer orders, website enquiries and the general website privacy notice are separate. The general notice is at https://dsamsovenandtable.com/privacy and does not replace this applicant notice.",
    },
    {
      title: "Information collected and why it is required",
      body: "The application form asks for full name, email address, phone number, location, relevant experience, availability, the vacancy applied for, and a short statement of interest. Current or most recent role, a portfolio or CV link, and a CV file may also be provided. These details are required so D Sams can identify the applicant, assess suitability for the selected vacancy, contact the applicant, and keep an auditable record of the application. Consent to this notice is required before an application can be submitted.",
    },
    {
      title: "How CVs and supporting documents are handled",
      body: "CVs and supporting documents are stored privately for the related application. They are not published on the website and are not given a permanent public web address. Authorised recruitment reviewers open them through BOMI using short-lived access. Documents are checked for file type and size before they are stored. They are kept separate from workforce evidence and employee records unless a later, explicitly authorised hire and onboarding action takes place.",
    },
    {
      title: "Who can access applications",
      body: "Access is limited to authorised D Sams administrators who hold recruitment permissions for this business. Workforce permissions alone do not open candidate records. Other businesses using BOMI cannot read or change D Sams applications. The public website can confirm that a submission was received by showing an application reference. That reference is not a way to open another person’s application or CV.",
    },
    {
      title: "Proposed retention and deletion arrangements",
      body: "These periods are a conservative proposal for owner review and are not a final approved retention policy. While an application is active, the application record and any uploaded CV are kept so the vacancy can be reviewed. If an application is withdrawn or rejected, uploaded CVs and supporting documents are deleted from private storage. Remaining unsuccessful application details are proposed to be kept for six months after that decision, then deleted unless the owner approves a different period. Hired applications stay in recruitment until the owner decides whether to start a separate workforce onboarding action. Test applications created for owner checking are withdrawn and deleted after review.",
    },
    {
      title: "Applicant rights and how to make a privacy request",
      body: "An applicant may ask D Sams to confirm whether an application is held, correct inaccurate details, or delete application information, subject to any record-keeping the owner later confirms is required. Until a dedicated privacy contact is approved, requests can be sent to the published D Sams contact route: hello@dsamsovenandtable.com or 070 483 11757. The owner still needs to confirm that this is the final contact route for recruitment privacy requests.",
    },
    {
      title: "Submitting an application is not being hired",
      body: "Sending an application records a candidate submission for recruitment review. It does not create a staff account, employment record, invitation, team assignment or login. Marking an application as hired also does not by itself add the person to the workforce. Workforce onboarding remains a separate authorised action.",
    },
    {
      title: "Infrastructure used to receive and store applications",
      body: "The careers website is hosted so applicants can submit a form. The website server sends the application to BOMI, the recruitment system used by authorised D Sams administrators. Application records are stored in BOMI’s hosted database. CVs are stored in private object storage and are retrieved only through authorised, short-lived access. Hosting, database and storage providers process this information only to operate those services. Signing credentials and private storage keys stay on the server and are not sent to the applicant’s browser.",
    },
  ],
} as const;
