import type { Metadata } from "next";
import { CataloguePage } from "@/components/catalogue/catalogue-page";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Restaurant",
  description:
    "Browse the D Sams restaurant menu: breakfast, lunch, dinner, rice dishes, mains, soups, proteins, sides and drinks.",
  path: "/restaurant",
  image: "/images/restaurant-table.jpg",
  imageAlt: "An inviting restaurant table set for a shared meal",
  keywords: ["D Sams restaurant", "Okposi restaurant", "Ebonyi State food"],
});

export default function RestaurantPage() {
  return <CataloguePage collection="restaurant" />;
}
