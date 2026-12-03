import { absoluteUrl, siteConfig } from "@/lib/site";
import type { BusinessInfo, Product } from "@/types";

/**
 * Structured data is intentionally conservative. It describes the business,
 * catalogue and navigation, but does not assert unconfirmed opening hours,
 * delivery areas, awards, reviews or payment capabilities.
 */
export const businessId = absoluteUrl("/#business");
export const websiteId = absoluteUrl("/#website");

export function businessSchema(business: BusinessInfo) {
  const [
    streetAddress = "Court Area Okposi",
    locality = "Ohaozara LGA",
    region = "Ebonyi State",
  ] = business.locationDisplay.split(",").map((part) => part.trim());

  const telephone = `+234${business.phoneDisplay
    .replace(/\D/g, "")
    .replace(/^0/, "")}`;

  return {
    "@context": "https://schema.org",
    "@type": ["Restaurant", "Bakery"],
    "@id": businessId,
    name: business.name,
    description: business.description,
    url: absoluteUrl("/"),
    image: absoluteUrl(siteConfig.defaultSocialImage),
    telephone,
    email: business.emailDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: locality,
      addressRegion: region,
      addressCountry: "NG",
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Ohaozara LGA, Ebonyi State",
    },
    disambiguatingDescription:
      "Frontend demonstration. Menu items, prices, availability, opening hours and fulfilment details are illustrative and require business approval.",
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: siteConfig.name,
    url: absoluteUrl("/"),
    inLanguage: siteConfig.language,
    publisher: { "@id": businessId },
    disambiguatingDescription:
      "Customer-facing frontend demonstration for D Sams Oven & Table.",
  };
}

export function breadcrumbSchema(
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function availabilitySchema(product: Product) {
  if (product.enquiryOnly || product.availability === "pre-order") {
    return "https://schema.org/PreOrder";
  }
  if (product.availability === "sold-out") {
    return "https://schema.org/SoldOut";
  }
  if (product.availability === "limited") {
    return "https://schema.org/LimitedAvailability";
  }
  return "https://schema.org/InStock";
}

export function productSchema(product: Product) {
  const minimumPrice = (product.variations ?? []).reduce(
    (total, variation) =>
      variation.required && variation.options.length > 0
        ? total + Math.min(...variation.options.map((option) => option.priceDelta))
        : total,
    product.price,
  );

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": absoluteUrl(`/products/${product.slug}#product`),
    name: product.name,
    description: product.description,
    image: absoluteUrl(product.image.src),
    sku: product.id,
    category: product.kind,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    url: absoluteUrl(`/products/${product.slug}`),
    ...(product.enquiryOnly
      ? {}
      : {
          offers: {
            "@type": "Offer",
            url: absoluteUrl(`/products/${product.slug}`),
            priceCurrency: "NGN",
            price: (minimumPrice / 100).toFixed(2),
            availability: availabilitySchema(product),
            seller: { "@id": businessId },
          },
        }),
    disambiguatingDescription:
      "Illustrative demonstration product. Price, ingredients, allergens and availability require business approval.",
  };
}
