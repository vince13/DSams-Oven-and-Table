import type { Metadata } from "next";
import { CataloguePage } from "@/components/catalogue/catalogue-page";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Bread Shop",
  description:
    "Explore D Sams everyday loaves, speciality bread, rolls, baguettes and bread bundles.",
  path: "/bread",
  image: "/images/hero-bread.jpg",
  imageAlt: "Golden artisan loaves with crisp crusts, ready for the table",
  keywords: ["fresh bread Okposi", "bakery Ebonyi State", "bread bundles"],
});

export default function BreadPage() {
  return <CataloguePage collection="bread" />;
}
