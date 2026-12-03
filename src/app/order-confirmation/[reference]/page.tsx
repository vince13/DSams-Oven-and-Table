import type { Metadata } from "next";
import { ConfirmationPage } from "@/components/checkout/confirmation-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Local demo confirmation",
    description: "A locally saved D Sams demonstration order.",
    path: "/order-confirmation",
    noIndex: true,
  }),
  referrer: "no-referrer",
};

export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return <ConfirmationPage key={reference} reference={reference} />;
}
