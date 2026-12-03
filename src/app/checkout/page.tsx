import type { Metadata } from "next";
import { CheckoutPage } from "@/components/checkout/checkout-page";
import { serverServices } from "@/services/server";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Guest checkout · Demo",
  description: "Try the local-only D Sams demonstration checkout.",
  path: "/checkout",
  noIndex: true,
});

export default async function Page() {
  const business = await serverServices.businessInfo.getBusinessInfo();
  return <CheckoutPage business={business} />;
}
