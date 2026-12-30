import type { Availability, Product, ProductCategory, ProductKind } from "@/types";
import { resolveProductImages } from "./images";
import { productKindForCategorySlug } from "./category-slug-kind";
import type { BomiCatalogue, BomiCatalogueProduct } from "./types";
import { approvedCatalogueCopy } from "../../lib/catalogue-approved-copy";
import { isKnownWebsiteSlug, websiteIdentityById, websiteIdentityBySlug } from "./website-identity";

const KINDS: ProductKind[] = ["restaurant", "bread", "cake", "pastry", "drink", "bundle"];

export interface MappedCatalogue {
  products: Product[];
  categories: ProductCategory[];
  lookup: Map<string, Product>;
}

/** BOMI menu_item rows use commerce category slugs; collection pages filter on mapped kind. */
export function kindFromCatalogueProduct(product: BomiCatalogueProduct): ProductKind {
  const raw = product.attributes.kind;
  if (typeof raw === "string" && KINDS.includes(raw as ProductKind)) return raw as ProductKind;
  const categorySlug = product.categorySlug?.trim();
  if (categorySlug) {
    const fromCategory = productKindForCategorySlug(categorySlug);
    if (fromCategory) return fromCategory;
  }
  const slug = `${product.categorySlug ?? ""} ${product.slug}`.toLowerCase();
  if (slug.includes("cake")) return "cake";
  if (slug.includes("pastry") || slug.includes("dessert")) return "pastry";
  if (slug.includes("bread") || slug.includes("loaf")) return "bread";
  if (slug.includes("drink")) return "drink";
  if (slug.includes("bundle")) return "bundle";
  if (product.productType === "menu_item") return "restaurant";
  return "restaurant";
}

function kindFrom(product: BomiCatalogueProduct): ProductKind {
  return kindFromCatalogueProduct(product);
}

function availabilityFrom(status: string): Availability {
  if (status === "out_of_stock") return "sold-out";
  if (status === "preorder") return "pre-order";
  return "available";
}

function attributeString(product: BomiCatalogueProduct, key: string): string | null {
  const value = product.attributes[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/**
 * Website URL slug. Matching a slug is not treated as identity on its own:
 * a BOMI legacyProductId must agree with the known D Sams product for that slug.
 */
export function claimedWebsiteSlug(product: BomiCatalogueProduct): {
  slug: string;
  identityConflict: boolean;
} {
  const alias = attributeString(product, "websiteSlug") ?? attributeString(product, "legacySlug");
  const legacyProductId = attributeString(product, "legacyProductId");
  const fromLegacyId = legacyProductId ? websiteIdentityById(legacyProductId) : undefined;
  let slug = alias ?? product.slug;
  if (!alias && fromLegacyId && (!isKnownWebsiteSlug(product.slug) || product.slug === fromLegacyId.slug)) {
    slug = fromLegacyId.slug;
  }
  const identity = websiteIdentityBySlug(slug);
  if (identity && legacyProductId && legacyProductId !== identity.id) {
    return { slug, identityConflict: true };
  }
  if (fromLegacyId && slug !== fromLegacyId.slug) {
    return { slug, identityConflict: true };
  }
  return { slug, identityConflict: false };
}

export function mapBomiProduct(
  product: BomiCatalogueProduct,
  websiteSlug = product.slug,
): Product | null {
  const variants = product.variants.filter((variant) => Number.isSafeInteger(variant.amountMinor));
  if (variants.length === 0) return null;
  const available = variants.filter((variant) => variant.availabilityStatus !== "out_of_stock");
  const priced = available.length > 0 ? available : variants;
  const base = priced.reduce((lowest, variant) =>
    variant.amountMinor < lowest.amountMinor ? variant : lowest,
  );
  const approved = approvedCatalogueCopy(websiteSlug);
  const description =
    approved?.description?.trim() || product.description?.trim() || product.name;
  const shortDescription =
    approved?.shortDescription?.trim() || description.slice(0, 140);
  const images = resolveProductImages({
    slug: websiteSlug,
    name: product.name,
    media: product.media,
  });
  return {
    id: product.id,
    slug: websiteSlug,
    name: product.name,
    shortDescription,
    description,
    categoryId: product.categorySlug ?? "menu",
    kind: kindFrom(product),
    price: base.amountMinor,
    currency: "NGN",
    defaultVariantId: base.id,
    image: images.image,
    gallery: images.gallery.length > 0 ? images.gallery : undefined,
    availability: variants.every((variant) => variant.availabilityStatus === "out_of_stock")
      ? "sold-out"
      : availabilityFrom(base.availabilityStatus),
    variations:
      variants.length > 1
        ? [
            {
              id: "bomi-variant",
              name: "Option",
              type: "option",
              required: true,
              options: variants.map((variant) => ({
                id: variant.id,
                name: variant.name,
                priceDelta: variant.amountMinor - base.amountMinor,
              })),
            },
          ]
        : undefined,
    tags: [product.productType],
    featured: product.attributes.featured === true,
    bestseller: product.attributes.bestseller === true,
    enquiryOnly: product.attributes.enquiryOnly === true,
    availabilityNote: approved?.availabilityNote?.trim() || undefined,
    servingNote: approved?.servingNote?.trim() || undefined,
    galleryNote: approved?.galleryNote?.trim() || undefined,
  };
}

export function mapBomiCatalogue(catalogue: BomiCatalogue): MappedCatalogue {
  const candidates: Array<{ source: BomiCatalogueProduct; product: Product }> = [];
  for (const source of catalogue.products) {
    const claim = claimedWebsiteSlug(source);
    const canonical = claim.identityConflict ? source.slug : claim.slug;
    if (claim.identityConflict && isKnownWebsiteSlug(source.slug)) {
      const identity = websiteIdentityBySlug(source.slug);
      const legacyProductId = attributeString(source, "legacyProductId");
      if (identity && legacyProductId && legacyProductId !== identity.id) {
        continue;
      }
    }
    const mapped = mapBomiProduct(source, canonical);
    if (mapped) candidates.push({ source, product: mapped });
  }

  const slugCounts = new Map<string, number>();
  for (const candidate of candidates) {
    slugCounts.set(candidate.product.slug, (slugCounts.get(candidate.product.slug) ?? 0) + 1);
  }

  const products = candidates
    .filter((candidate) => (slugCounts.get(candidate.product.slug) ?? 0) === 1)
    .map((candidate) => candidate.product);

  const lookup = new Map<string, Product>();
  for (const candidate of candidates) {
    if ((slugCounts.get(candidate.product.slug) ?? 0) !== 1) continue;
    lookup.set(candidate.product.slug, candidate.product);
    if (candidate.source.slug !== candidate.product.slug && !lookup.has(candidate.source.slug)) {
      lookup.set(candidate.source.slug, candidate.product);
    }
  }

  const categories = new Map<string, ProductCategory>();
  for (const product of products) {
    if (categories.has(product.categoryId)) continue;
    const source = catalogue.products.find((item) => (item.categorySlug ?? "menu") === product.categoryId);
    categories.set(product.categoryId, {
      id: product.categoryId,
      name: source?.categoryName ?? "Menu",
      description: "",
      kind: product.kind,
      sortOrder: categories.size,
    });
  }
  return { products, categories: [...categories.values()], lookup };
}

export function resolveMappedProduct(catalogue: MappedCatalogue, slug: string): Product | undefined {
  return catalogue.lookup.get(slug);
}
