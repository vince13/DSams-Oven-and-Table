import type { Metadata } from "next";
import { CartPage } from "@/components/checkout/cart-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Your cart",
  description: "Review the items in your local D Sams demonstration cart.",
  path: "/cart",
  noIndex: true,
});

export default function Page() {
  return <CartPage />;
}
