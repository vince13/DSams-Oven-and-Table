import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CartProvider } from "@/components/cart/cart-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig, siteIndexable, siteUrl } from "@/lib/site";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { businessSchema, websiteSchema } from "@/lib/structured-data";
import { serverServices } from "@/services/server";
import { loadAppDeployments } from "@/services/bomi/deployments";
import { buildPlacementNavItems } from "@/lib/app-placement-contract";
import "./globals.css";

const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
  preload: true,
});

const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "D Sams Oven & Table | Bakery, Restaurant & Celebrations",
    template: "%s | D Sams Oven & Table",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "D Sams Oven & Table",
    "bakery Okposi",
    "restaurant Ebonyi State",
    "celebration cakes Nigeria",
    "fresh bread Okposi",
    "Ohaozara food",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "food",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: "D Sams Oven & Table | Bakery, Restaurant & Celebrations",
    description: siteConfig.description,
    url: "/",
    images: [
      {
        url: siteConfig.defaultSocialImage,
        alt: siteConfig.defaultSocialImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "D Sams Oven & Table | Bakery, Restaurant & Celebrations",
    description: siteConfig.description,
    images: [siteConfig.defaultSocialImage],
  },
  robots: siteIndexable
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
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: siteConfig.shortName,
    statusBarStyle: "default",
  },
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: siteConfig.themeColor,
  colorScheme: "light",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [business, deployment] = await Promise.all([
    serverServices.businessInfo.getBusinessInfo(),
    loadAppDeployments(),
  ]);
  const connected = bomiStorefrontConfigured();
  const placementNavItems = buildPlacementNavItems(deployment);

  return (
    <html lang="en-NG" data-scroll-behavior="smooth" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="min-h-screen">
        <JsonLd data={[businessSchema(business), websiteSchema()]} />
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-cocoa px-5 py-3 text-sm font-semibold text-white transition-transform focus:translate-y-0"
        >
          Skip to main content
        </a>
        <CartProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader connected={connected} placementNavItems={placementNavItems} />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
