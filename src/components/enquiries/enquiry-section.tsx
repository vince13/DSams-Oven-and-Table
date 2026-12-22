import { Suspense } from "react";
import { enquiryPrivacyNoticeVersion } from "@/lib/enquiry-consent";
import { loadCatalogueSnapshot } from "@/services/bomi/safe-catalogue";
import { EnquiryForm } from "./enquiry-form";
import { emptyEnquiryFields } from "./enquiry-fields";
import { EnquiryPrefillClient } from "./enquiry-prefill-client";

export async function EnquirySection() {
  const [snapshot, privacyNoticeVersion] = await Promise.all([
    loadCatalogueSnapshot(),
    enquiryPrivacyNoticeVersion(),
  ]);
  const products = snapshot.products.map(({ id, slug, name }) => ({ id, slug, name }));

  return (
    <Suspense
      fallback={
        <EnquiryForm
          initialValues={emptyEnquiryFields()}
          products={products}
          privacyNoticeVersion={privacyNoticeVersion}
        />
      }
    >
      <EnquiryPrefillClient products={products} privacyNoticeVersion={privacyNoticeVersion} />
    </Suspense>
  );
}
