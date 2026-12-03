import { services } from "@/services/public";
import { EnquiryForm } from "./enquiry-form";
import { getEnquiryPrefill, type EnquiryQuery } from "./enquiry-fields";

export async function EnquirySection({ query = {} }: { query?: EnquiryQuery }) {
  const catalogue = await services.catalogue.listProducts();
  const products = catalogue.map(({ id, slug, name }) => ({ id, slug, name }));
  const { initialValues, notices } = getEnquiryPrefill(query, products);
  return <EnquiryForm key={JSON.stringify(initialValues)} initialValues={initialValues} products={products} notices={notices} />;
}
