import { demoProducts } from "../../data/products";
import type { ProductImage } from "../../types";

export interface WebsiteProductIdentity {
  id: string;
  slug: string;
  name: string;
  image: ProductImage;
  gallery?: ProductImage[];
}

const identities = demoProducts.map((product) => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  image: { src: product.image.src, alt: product.image.alt },
  gallery: product.gallery?.map((image) => ({ src: image.src, alt: image.alt })),
}));

const bySlug = new Map(identities.map((item) => [item.slug, item]));
const byId = new Map(identities.map((item) => [item.id, item]));

/** Existing website catalogue identity. Used for URL, cart and photograph continuity only. */
export function websiteProductIdentities(): readonly WebsiteProductIdentity[] {
  return identities;
}

export function websiteIdentityBySlug(slug: string): WebsiteProductIdentity | undefined {
  return bySlug.get(slug);
}

export function websiteIdentityById(id: string): WebsiteProductIdentity | undefined {
  return byId.get(id);
}

export function isKnownWebsiteSlug(slug: string): boolean {
  return bySlug.has(slug);
}
