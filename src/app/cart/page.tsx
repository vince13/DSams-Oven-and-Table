import type { Metadata } from "next";
import { CartPage } from "@/components/checkout/cart-page";
import { pageMetadata } from "@/lib/seo";
import { bomiStorefrontConfigured } from "@/services/bomi/config";

export const metadata: Metadata = pageMetadata({
  title: "Your cart",
  description: "Review the items in your D Sams cart.",
  path: "/cart",
  noIndex: true,
});

export default function Page() {
  return <CartPage initialConnected={bomiStorefrontConfigured()} />;
}
