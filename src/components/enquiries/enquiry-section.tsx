import { Suspense } from "react";
import { serverServices } from "@/services/server";
import { EnquiryForm } from "./enquiry-form";
import { emptyEnquiryFields } from "./enquiry-fields";
import { EnquiryPrefillClient } from "./enquiry-prefill-client";

export async function EnquirySection() {
  const catalogue = await serverServices.catalogue.listProducts();
  const products = catalogue.map(({ id, slug, name }) => ({ id, slug, name }));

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
