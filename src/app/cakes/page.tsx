import type { Metadata } from "next";
import { CataloguePage } from "@/components/catalogue/catalogue-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cakes & Pastries",
  description:
    "Explore birthday cakes, celebration cakes, pastries and desserts from D Sams Oven & Table, with options, sample prices and custom-order enquiries.",
  path: "/cakes",
  image: "/images/vanilla-cake.jpg",
  imageAlt: "A beautifully decorated celebration cake with a creamy finish",
  keywords: ["celebration cakes Okposi", "birthday cakes Ebonyi", "pastries"],
});

export default function CakesPage() {
  return <CataloguePage collection="cakes" />;
}
