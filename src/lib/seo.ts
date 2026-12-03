import type { Metadata } from "next";
import { absoluteUrl, siteConfig, siteIndexable } from "@/lib/site";

type PageMetadataInput = {
  title: string;
  description: string;
  /** Root-relative canonical path, e.g. "/restaurant". */
  path: string;
  /** Root-relative social image. Defaults to the site-wide bakery image. */
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  type?: "website" | "article";
  /** Private or transient pages should never be indexed. */
  noIndex?: boolean;
  /**
   * Use when the title already contains the brand, e.g. the homepage, which
   * sits in the same route segment as the root layout and does not inherit its
   * title template.
   */
  fullTitle?: boolean;
};

/**
 * Builds consistent page metadata: canonical URL, Open Graph, Twitter card and
 * an explicit robots directive. Keeps every page in step with the configurable
 * production domain in `src/lib/site.ts`.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = siteConfig.defaultSocialImage,
  imageAlt = siteConfig.defaultSocialImageAlt,
  keywords,
  type = "website",
  noIndex = false,
  fullTitle = false,
}: PageMetadataInput): Metadata {
  const canonical = absoluteUrl(path);
  const socialImage = absoluteUrl(image);
  const socialTitle = fullTitle ? title : `${title} | ${siteConfig.name}`;
  const index = siteIndexable && !noIndex;

  return {
    title: fullTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      type,
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title: socialTitle,
      description,
      url: canonical,
      images: [{ url: socialImage, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: false },
  };
}
