import type { ProductImage } from "../../types";
import { resolveSiteEnvironment } from "../../lib/site";
import { websiteIdentityBySlug } from "./website-identity";

export const GENERIC_PRODUCT_IMAGE: ProductImage = {
  src: "/images/bakery-table.jpg",
  alt: "Food from D Sams Oven & Table",
};

export function siteImagePath(
  url: string,
  siteUrl = resolveSiteEnvironment().siteUrl.origin,
): string | null {
  if (!url) return null;
  try {
    const target = new URL(url.startsWith("/") ? `${siteUrl.replace(/\/+$/, "")}${url}` : url);
    const site = new URL(siteUrl);
    if (target.origin === site.origin && target.pathname.startsWith("/images/")) {
      return target.pathname;
    }
  } catch {
    return null;
  }
  return null;
}

export function proxiedMediaUrl(url: string): string {
  if (url.startsWith("/images/") || url.startsWith("/api/storefront/media/")) return url;
  const localPath = siteImagePath(url);
  if (localPath) return localPath;
  return `/api/storefront/media/${Buffer.from(url, "utf8").toString("base64url")}`;
}

/**
 * Image priority:
 * 1. Approved BOMI replacement image
 * 2. Existing D Sams photograph for the website slug
 * 3. Generic fallback
 */
export function resolveProductImages(input: {
  slug: string;
  name: string;
  media: Array<{ url: string | null; altText: string | null }>;
}): { image: ProductImage; gallery: ProductImage[] } {
  const media = input.media.filter((item) => item.url);
  if (media[0]?.url) {
    return {
      image: {
        src: proxiedMediaUrl(media[0].url),
        alt: media[0].altText?.trim() || input.name,
      },
      gallery: media.slice(1).map((item) => ({
        src: proxiedMediaUrl(item.url as string),
        alt: item.altText?.trim() || input.name,
      })),
    };
  }
  const existing = websiteIdentityBySlug(input.slug);
  if (existing) {
    return {
      image: { ...existing.image },
      gallery: existing.gallery?.map((image) => ({ ...image })) ?? [],
    };
  }
  return { image: { ...GENERIC_PRODUCT_IMAGE, alt: input.name }, gallery: [] };
}

export function isAllowedMediaTarget(
  target: URL,
  allowedOrigins: Array<string | null | undefined>,
): boolean {
  if (target.protocol !== "https:" && target.protocol !== "http:") return false;
  if (target.username || target.password) return false;
  return allowedOrigins.some((origin) => {
    if (!origin) return false;
    try {
      return target.origin === new URL(origin).origin;
    } catch {
      return false;
    }
  });
}
