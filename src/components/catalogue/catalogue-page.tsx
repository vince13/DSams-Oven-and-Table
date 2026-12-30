import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, ShoppingBag } from "lucide-react";
import { serverServices } from "@/services/server";
import { loadCatalogueSnapshot } from "@/services/bomi/safe-catalogue";
import { CatalogueBrowser } from "@/components/catalogue/catalogue-browser";
import { CatalogueAvailabilityNotice } from "@/components/catalogue/catalogue-availability";
import { catalogueIsBrowseable } from "@/lib/catalogue-availability";
import { bomiStorefrontConfigured } from "@/services/bomi/config";

export type Collection = "restaurant" | "bakery" | "bread" | "cakes" | "all";

const collections = {
  restaurant: {
    eyebrow: "From our kitchen to your table",
    title: "Good food.\nGreat company.",
    description: "Familiar favourites, comforting bowls and something a little special. Find your next breakfast, a leisurely lunch or a dinner worth sitting down for.",
    image: "/images/restaurant-table.jpg",
    alt: "An inviting restaurant table set for a shared meal",
    browse: "Explore the menu",
    catalogueTitle: "What are you in the mood for?",
    enquiryType: "catering",
    enquiryLabel: "Feeding a crowd?",
    enquiryTitle: "A bigger table. The same warm welcome.",
    enquiryDescription: "Planning an office lunch, a family gathering or a special event? Start a catering enquiry to explore a menu around your occasion.",
    enquiryAction: "Discuss catering",
    details: ["Breakfast, lunch & dinner", "Mix and match your plate", "Collection & delivery"],
  },
  bakery: {
    eyebrow: "Welcome to the bakery",
    title: "Golden mornings.\nSweeter afternoons.",
    description: "Find your everyday loaf, a flaky pastry for a quiet moment, or a cake to bring everyone together. Explore the bakery in one collection, with dedicated bread and cake shops when you know what you love.",
    image: "/images/bakery-table.jpg",
    alt: "A rustic sliced loaf with a golden crust on a bakery table",
    browse: "Explore the bakery",
    catalogueTitle: "From the oven, for your table.",
    enquiryType: "bulk-bread",
    enquiryLabel: "Baked for a bigger occasion",
    enquiryTitle: "From a few extra loaves to a celebration.",
    enquiryDescription: "Planning bread for a team or something sweet for an occasion? Explore a bulk-bread enquiry, or visit the cake collection for a bespoke celebration request.",
    enquiryAction: "Discuss a bakery order",
    details: ["Bread at the heart of it", "Pastries & celebration cakes", "One shared basket"],
  },
  bread: {
    eyebrow: "The bread shop",
    title: "Simple things.\nBeautifully baked.",
    description: "A golden crust, a soft centre, a reason to slow down. Explore everyday loaves, characterful bakes and bundles made for sharing around your table.",
    image: "/images/hero-bread.jpg",
    alt: "Golden artisan loaves with crisp crusts, ready for the table",
    browse: "Find your daily loaf",
    catalogueTitle: "Your daily bread, and a little more.",
    enquiryType: "bulk-bread",
    enquiryLabel: "More loaves, more possibilities",
    enquiryTitle: "Good bread belongs on every table.",
    enquiryDescription: "Stocking a café, hosting guests or planning a regular bread supply? Tell us about your quantities, preferred bakes and dates in a bulk-order enquiry.",
    enquiryAction: "Enquire about bulk bread",
    details: ["Everyday & speciality loaves", "Sizes for your household", "Bulk & business enquiries"],
  },
  cakes: {
    eyebrow: "Cakes, pastries & little joys",
    title: "Every occasion\ndeserves a little joy.",
    description: "Candles to blow out. Milestones to mark. Or simply a lovely afternoon. Explore celebration cakes, buttery pastries and sweet finishing touches.",
    image: "/images/vanilla-cake.jpg",
    alt: "A beautifully decorated celebration cake with a creamy finish",
    browse: "Explore the sweet side",
    catalogueTitle: "For big moments. And little treats.",
    enquiryType: "custom-cake",
    enquiryLabel: "Dream it. Let’s talk about it.",
    enquiryTitle: "Your occasion, your kind of cake.",
    enquiryDescription: "From a favourite flavour to a tiered centrepiece, share your inspiration, guest count and date. Bespoke designs and event cakes begin with an enquiry, not a fixed-price order.",
    enquiryAction: "Start a custom cake enquiry",
    details: ["Choose your size & flavour", "Pastries & desserts", "Bespoke designs by enquiry"],
  },
  all: {
    eyebrow: "The whole table",
    title: "From the oven.\nFrom the heart.",
    description: "A comforting meal, your daily loaf or something sweet to celebrate. Browse the current collection in one place.",
    image: "/images/bakery-table.jpg",
    alt: "A generous spread of freshly baked bread and food to share",
    browse: "Browse everything",
    catalogueTitle: "Find your next favourite.",
    enquiryType: "general",
    enquiryLabel: "Something a little different?",
    enquiryTitle: "Let’s make room for your ideas.",
    enquiryDescription: "Planning a gathering, a custom cake or a larger bread order? Tell us what you have in mind and start an enquiry.",
    enquiryAction: "Start an enquiry",
    details: ["Restaurant favourites", "Fresh bread & bundles", "Cakes, pastries & desserts"],
  },
} as const;

export async function CataloguePage({ collection }: { collection: Collection }) {
  const content = collections[collection];
  const connected = bomiStorefrontConfigured();
  const snapshot = await loadCatalogueSnapshot();
  const allProducts = snapshot.products;
  const allCategories = snapshot.categories;
  const browseable = catalogueIsBrowseable(snapshot.availability);
  const menuProducts =
    collection === "restaurant" && browseable ? await serverServices.menu.listMenuItems() : [];
  const products = collection === "restaurant"
    ? [...menuProducts, ...allProducts.filter((product) => product.kind === "bundle" && product.categoryId !== "bread-bundles")]
    : allProducts.filter((product) => {
        if (collection === "bakery") return ["bread", "cake", "pastry"].includes(product.kind) || product.categoryId === "bread-bundles";
        if (collection === "bread") return product.kind === "bread" || product.categoryId === "bread-bundles";
        if (collection === "cakes") return product.kind === "cake" || product.kind === "pastry";
        return true;
      });
  const categoryKind = collection === "restaurant" ? "all" : collection === "cakes" ? "cake" : "bread";
  const categories = allCategories
    .filter((category) => collection === "all" || category.kind === categoryKind || products.some((product) => product.categoryId === category.id))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <>
      <section className="container-page pt-5 sm:pt-8" aria-labelledby="collection-heading">
        <div className="grid overflow-hidden rounded-[1.8rem] bg-shell lg:min-h-135 lg:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14 lg:px-12">
            <p className="eyebrow text-ember">{content.eyebrow}</p>
            <h1 id="collection-heading" className="display-title mt-5 whitespace-pre-line text-[clamp(2.6rem,5vw,4.6rem)] text-cocoa">{content.title}</h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-muted sm:text-base">{content.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#catalogue" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember">{content.browse}<ArrowDown aria-hidden className="h-4 w-4" /></a>
              <Link href={`/enquiries?type=${content.enquiryType}`} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-cocoa/20 px-5 text-sm font-semibold hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember">{collection === "cakes" ? "Custom cake enquiry" : collection === "bread" ? "Bulk orders" : "Plan a gathering"}<ArrowUpRight aria-hidden className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="relative min-h-72 sm:min-h-96 lg:min-h-full">
            <Image src={content.image} alt={content.alt} fill priority sizes="(max-width: 1023px) 100vw, 600px" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-cocoa/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-3 text-white sm:bottom-8 sm:left-8 sm:right-8">
              <p className="max-w-56 font-display text-2xl leading-tight">A little warmth.<br />A lot to love.</p>
              <span className="rounded-full border border-white/50 bg-cocoa/40 px-3 py-2 text-[10px] font-bold uppercase tracking-wider">{connected ? "Website photograph" : "Sample imagery"}</span>
            </div>
          </div>
        </div>
        <ul className="flex flex-wrap justify-between gap-x-6 gap-y-3 border-b border-line px-1 py-5 sm:px-4">
          {content.details.map((detail) => <li key={detail} className="flex items-center gap-2 text-xs font-medium text-muted"><Check aria-hidden className="h-4 w-4 text-ember" />{detail}</li>)}
        </ul>
      </section>

      {collection === "bakery" && (
        <nav aria-label="Bakery collections" className="container-page mt-7 flex flex-wrap gap-3">
          <Link href="/bread" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-semibold hover:bg-shell">Visit the bread shop <ArrowUpRight aria-hidden className="h-4 w-4" /></Link>
          <Link href="/cakes" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-semibold hover:bg-shell">Explore cakes &amp; pastries <ArrowUpRight aria-hidden className="h-4 w-4" /></Link>
        </nav>
      )}

      <CatalogueAvailabilityNotice
        availability={snapshot.availability}
        refreshedAt={snapshot.refreshedAt}
      />
      {browseable ? (
        <CatalogueBrowser products={products} categories={categories} showMealPeriods={collection === "restaurant" || collection === "all"} title={content.catalogueTitle} connected={connected} />
      ) : null}

      <section aria-labelledby="enquiry-heading" className="container-page pb-10 sm:pb-16">
        <div className="relative overflow-hidden rounded-[1.8rem] bg-cocoa px-6 py-10 text-cream sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-12 lg:py-14">
          <div className="max-w-2xl">
            <p className="eyebrow text-honey">{content.enquiryLabel}</p>
            <h2 id="enquiry-heading" className="mt-4 font-display text-3xl leading-tight tracking-tight sm:text-4xl">{content.enquiryTitle}</h2>
            <p className="mt-4 text-sm leading-7 text-cream/75">{content.enquiryDescription}</p>
          </div>
          <Link href={`/enquiries?type=${content.enquiryType}`} className="mt-7 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-cream px-6 text-sm font-semibold text-cocoa hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-honey lg:mt-0">{content.enquiryAction}<ArrowUpRight aria-hidden className="h-4 w-4" /></Link>
        </div>
        <div className="mt-7 flex items-start gap-3 rounded-2xl border border-line p-5 text-sm text-muted">
          <ShoppingBag aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
          <p className="leading-6"><span className="font-semibold text-cocoa">Make yourself at home.</span> {connected ? "Add approved products to one cart, then choose collection or delivery at checkout. Payment is not taken on this website." : "Mix products in one demo cart, then explore collection or delivery at checkout. No payment is taken and no real order or enquiry is sent."}</p>
        </div>
      </section>
    </>
  );
}
