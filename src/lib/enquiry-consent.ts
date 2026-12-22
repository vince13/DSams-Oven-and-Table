import { loadStorefrontSiteContent } from "@/services/bomi/site-content";

const FALLBACK = "website-privacy-published";

export async function enquiryPrivacyNoticeVersion(): Promise<string> {
  const content = await loadStorefrontSiteContent();
  const published = content.websitePolicies.privacy?.version?.trim();
  return published || process.env.BOMI_STOREFRONT_ENQUIRY_PRIVACY_NOTICE_VERSION?.trim() || FALLBACK;
}