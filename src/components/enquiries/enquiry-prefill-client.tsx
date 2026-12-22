"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EnquiryForm } from "./enquiry-form";
import {
  enquiryTypes,
  getEnquiryPrefill,
  type EnquiryProduct,
  type EnquiryQuery,
} from "./enquiry-fields";

export function EnquiryPrefillClient({
  products,
  privacyNoticeVersion,
}: {
  products: EnquiryProduct[];
  privacyNoticeVersion: string;
}) {
  const searchParams = useSearchParams();
  const options = searchParams.getAll("options");
  const query: EnquiryQuery = {
    type: searchParams.get("type") ?? undefined,
    product: searchParams.get("product") ?? undefined,
    options: options.length > 1 ? options : options[0],
  };
  const { initialValues, notices } = getEnquiryPrefill(query, products);

  return (
    <EnquiryForm
      key={JSON.stringify(initialValues)}
      initialValues={initialValues}
      products={products}
      notices={notices}
      privacyNoticeVersion={privacyNoticeVersion}
    />
  );
}

export function EnquiryTypeNav() {
  const searchParams = useSearchParams();
  const preserved: Record<string, string | string[]> = {};
  const product = searchParams.get("product");
  const options = searchParams.getAll("options");
  if (product) preserved.product = product;
  if (options.length === 1) preserved.options = options[0];
  else if (options.length > 1) preserved.options = options;

  return (
    <nav aria-label="Enquiry types" className="mt-5 flex flex-wrap gap-2">
      {enquiryTypes.map((type) => (
        <Link
          key={type.value}
          href={{ pathname: "/enquiries", query: { ...preserved, type: type.value } }}
          className="rounded-full border border-line bg-paper px-4 py-2.5 text-sm text-cocoa transition-colors hover:border-ember hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          {type.label}
        </Link>
      ))}
    </nav>
  );
}
