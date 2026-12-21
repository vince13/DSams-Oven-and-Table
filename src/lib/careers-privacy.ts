/** Applicant-facing careers privacy wording prepared for owner and legal review. Not an approved policy. */
export const CAREERS_PRIVACY_NOTICE_VERSION = "draft-owner-review-2026-12-21";

export const CAREERS_PRIVACY_NOTICE = {
  title: "Applicant privacy notice",
  status:
    "This wording is prepared for D Sams owner and legal review. It is not an approved privacy policy.",
  sections: [
    {
      title: "Who receives and processes the application",
      body: "D Sams Oven & Table receives job applications submitted through this careers page. The application is recorded in BOMI, the recruitment system used by authorised D Sams administrators.",
    },
    {
      title: "Why applicant information is collected",
      body: "The information is collected to assess suitability for a published vacancy, contact the applicant about that application, and keep an auditable recruitment record.",
    },
    {
      title: "How CVs and other documents are handled",
      body: "CVs and supporting documents are stored privately. They are not published on the website and are not available at a public web address. Authorised recruitment reviewers can open them through BOMI.",
    },
    {
      title: "Who can access recruitment records",
      body: "Access is limited to authorised D Sams administrators with recruitment permissions for this business. Workforce permissions alone do not open candidate records. Other businesses cannot read or change D Sams applications.",
    },
    {
      title: "How long applicant data is retained",
      body: "Retention periods require owner and legal approval. Until that approval, D Sams will keep unsuccessful applications only for as long as needed to complete the recruitment process and meet applicable obligations. Applicants should not treat any unpublished period as final.",
    },
    {
      title: "Correction or deletion",
      body: "An applicant may ask D Sams to correct or delete application information, subject to applicable legal and record-keeping obligations. The contact route for those requests also requires owner confirmation before live recruitment.",
    },
  ],
} as const;
