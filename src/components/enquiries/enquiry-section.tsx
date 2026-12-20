import { Suspense } from "react";
import { loadCatalogueSnapshot } from "@/services/bomi/safe-catalogue";
import { EnquiryForm } from "./enquiry-form";
import { emptyEnquiryFields } from "./enquiry-fields";
import { EnquiryPrefillClient } from "./enquiry-prefill-client";

export async function EnquirySection() {
  const snapshot = await loadCatalogueSnapshot();
  const products = snapshot.products.map(({ id, slug, name }) => ({ id, slug, name }));

  return (
    <Suspense
      fallback={
        <EnquiryForm
          initialValues={emptyEnquiryFields()}
          products={products}
        />
      }
    >
      <EnquiryPrefillClient products={products} />
    </Suspense>
  );
}
