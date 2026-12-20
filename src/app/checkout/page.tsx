import type { Metadata } from "next";
import { CheckoutPage } from "@/components/checkout/checkout-page";
import { ConnectedCheckoutPage } from "@/components/checkout/connected-checkout-page";
import { serverServices } from "@/services/server";
import { pageMetadata } from "@/lib/seo";
import { bomiStorefrontConfigured } from "@/services/bomi/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Guest checkout",
  description: "Guest checkout for D Sams Oven & Table.",
  path: "/checkout",
  noIndex: true,
});

export default async function Page() {
  if (bomiStorefrontConfigured()) return <ConnectedCheckoutPage />;
  const business = await serverServices.businessInfo.getBusinessInfo();
  return <CheckoutPage business={business} />;
}
