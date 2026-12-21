import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const contentSecurityPolicy = [
  "default-src 'self'",
  isProduction
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2_678_400,
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/api/storefront/media/**" }],
  },
  async redirects() {
    return [
      // Canonical host: fold www traffic onto the apex production domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.dsamsovenandtable.com" }],
        destination: "https://dsamsovenandtable.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    const productionExtras =
      process.env.NODE_ENV === "production"
        ? [
            {
              key: "Strict-Transport-Security",
              value: "max-age=63072000; includeSubDomains; preload",
            },
          ]
        : [];
    const policyNoStore = [
      { key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" },
      { key: "CDN-Cache-Control", value: "no-store" },
      { key: "Vercel-CDN-Cache-Control", value: "no-store" },
    ];
    return [
      {
        source: "/:path*",
        headers: [...securityHeaders, ...productionExtras],
      },
      {
        source: "/privacy",
        headers: policyNoStore,
      },
      {
        source: "/terms",
        headers: policyNoStore,
      },
      {
        source: "/refunds",
        headers: policyNoStore,
      },
      {
        source: "/allergens",
        headers: policyNoStore,
      },
    ];
  },
};

export default nextConfig;
