import type { Metadata } from "next";
import { ConfirmationPage } from "@/components/checkout/confirmation-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Find your local demo",
    description: "Open a locally saved D Sams demonstration order.",
    path: "/order-confirmation",
    noIndex: true,
  }),
  referrer: "no-referrer",
};

export default function Page() {
  return <ConfirmationPage />;
}
