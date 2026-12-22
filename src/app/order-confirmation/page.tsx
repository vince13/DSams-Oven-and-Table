import type { Metadata } from "next";
import { ConfirmationPage } from "@/components/checkout/confirmation-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Order confirmation",
    description: "Open your D Sams guest order confirmation.",
    path: "/order-confirmation",
    noIndex: true,
  }),
  referrer: "no-referrer",
};

export default function Page() {
  return <ConfirmationPage />;
}
