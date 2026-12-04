/**
 * Central site configuration.
 *
 * The owner-supplied production domain is https://dsamsovenandtable.com.
 * NEXT_PUBLIC_SITE_URL (or SITE_URL for server-only deployments) can override
 * it for previews, staging or a future domain move, but the live domain is the
 * default so canonical URLs, sitemap entries and structured data are correct
 * without extra configuration.
 */
function parseSiteUrl(raw: string | undefined): URL | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const withProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(value)
      ? value
      : `https://${value}`;
    const url = new URL(withProtocol);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    return url;
  } catch {
    return null;
  }
}

export const productionSiteUrl = new URL("https://dsamsovenandtable.com");

export function resolveSiteEnvironment(
  env: Record<string, string | undefined> = process.env,
) {
  const isPreview = env.VERCEL_ENV?.trim().toLowerCase() === "preview";
  const explicitUrl =
    parseSiteUrl(env.NEXT_PUBLIC_SITE_URL) ?? parseSiteUrl(env.SITE_URL);
  const previewUrl = isPreview ? parseSiteUrl(env.VERCEL_URL) : null;
  const siteUrl = explicitUrl ?? previewUrl ?? productionSiteUrl;

  const indexOverride = env.NEXT_PUBLIC_SITE_INDEXABLE?.trim().toLowerCase();
  const siteIndexable = isPreview
    ? false
    : indexOverride === "true"
      ? true
      : indexOverride === "false"
        ? false
        : env.NODE_ENV === "production";

  return { siteUrl, siteIndexable };
}

const resolved = resolveSiteEnvironment();
export const siteUrl = resolved.siteUrl;

/**
 * Production is indexable; development builds and Vercel Preview deployments
 * stay out of search results. Vercel Preview deployments always force
 * noindex (`NEXT_PUBLIC_SITE_INDEXABLE` cannot override `VERCEL_ENV=preview`).
 * Outside Preview deployments, `NEXT_PUBLIC_SITE_INDEXABLE=true/false`
 * overrides the default when needed.
 */
export const siteIndexable = resolved.siteIndexable;

export const siteConfig = {
  name: "D Sams Oven & Table",
  shortName: "D Sams",
  tagline: "Good food. Warm moments.",
  description:
    "A bakery, restaurant and celebration kitchen bringing fresh bread, beautiful cakes and generous meals together under one roof in Okposi, Ebonyi State.",
  email: "hello@dsamsovenandtable.com",
  locale: "en_NG",
  language: "en-NG",
  themeColor: "#963c24",
  backgroundColor: "#fbf7ef",
  defaultSocialImage: "/images/hero-bread.jpg",
  defaultSocialImageAlt:
    "Three rustic seeded loaves of bread resting on a dark bakery table",
} as const;

export function absoluteUrl(path = "/"): string {
  return new URL(path, siteUrl).toString();
}

export function canonicalPath(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}
