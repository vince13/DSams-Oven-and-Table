# D Sams Oven & Table — Implementation Report

**Date:** 3 December 2026  
**Scope:** Standalone Next.js frontend in this workspace (`dsams-oven-table`). No backend, database, payment provider, or BOMI integration was added.

---

## 1. What Was Inspected

All application routes, shared components, domain types, service contracts and demo adapters, SEO/metadata configuration, CSS theme tokens, documentation, and unit/E2E test suites were inspected directly:

- **App Router pages & boundaries:** `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/restaurant/page.tsx`, `src/app/bakery/page.tsx`, `src/app/bread/page.tsx`, `src/app/cakes/page.tsx`, `src/app/products/page.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/cart/page.tsx`, `src/app/checkout/page.tsx`, `src/app/order-confirmation/page.tsx`, `src/app/order-confirmation/[reference]/page.tsx`, `src/app/enquiries/page.tsx`, `src/app/about/page.tsx`, `src/app/contact/page.tsx`, `src/app/careers/page.tsx`, `src/app/careers/[slug]/page.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/manifest.ts`, `src/app/globals.css`, `src/app/error.tsx`, and `src/app/not-found.tsx`.
- **Components:** `src/components/layout/*`, `src/components/catalogue/*`, `src/components/product/*`, `src/components/cart/*`, `src/components/checkout/*`, `src/components/enquiries/*`, `src/components/careers/*`, `src/components/brand/logo.tsx`, `src/components/seo/json-ld.tsx`, and `src/components/ui/*`.
- **Libraries, data & services:** `src/lib/site.ts`, `src/lib/seo.ts`, `src/lib/structured-data.ts`, `src/lib/cart-helpers.ts`, `src/lib/format.ts`, `src/data/*`, `src/types/*`, `src/services/contracts.ts`, `src/services/index.ts`, and `src/services/demo/*`.
- **Configuration, documentation & tests:** `next.config.ts`, `package.json`, `playwright.config.ts`, `.env.example`, `README.md`, `docs/*`, `src/services/demo/adapters.test.cjs`, and `tests/*.spec.ts`.

---

## 2. What Was Incomplete Before This Pass

When comparing the codebase against the full project requirements and the earlier 2 December 2026 audit (`docs/IMPLEMENTATION-AUDIT-2026-12-02.md`):

1. **Already settled prior to this pass (on 3 December 2026):**
   - Domain (`https://dsamsovenandtable.com`), email (`hello@dsamsovenandtable.com`), configurable `NEXT_PUBLIC_SITE_URL` / `SITE_URL` / `NEXT_PUBLIC_SITE_INDEXABLE`, `www` → apex redirect (`next.config.ts`), security headers, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `pageMetadata` canonical/OG/Twitter helpers, JSON-LD structured data, and homepage/contact/footer contact consistency.
2. **Remaining technical gaps found during inspection:**
   - **Direct data coupling:** `src/app/page.tsx` and `src/lib/structured-data.ts` imported `demoBusinessInfo` directly from `@/data/business`, and `src/components/careers/job-application-form.tsx` and `src/app/careers/[slug]/page.tsx` imported `jobPositions` / `getJobBySlug` directly from `@/data/careers`, bypassing the `services` layer.
   - **Careers demo service hardening:** `src/services/demo/careers.ts` generated `DS-JOB-` references with `Math.random()` instead of `crypto.getRandomValues`, skipped service-boundary input validation, and did not share `src/services/demo/storage.ts` error handling (`SUBMISSION_STORAGE_ERROR`).
   - **Careers form guards & accessibility:** `JobApplicationForm` lacked a concurrent double-submit ref guard, input `maxLength` attributes, and focus management on submission errors.
   - **WCAG colour contrast:** Several small/uppercase text labels used `text-cocoa/50`, `text-cocoa/55`, or `text-cocoa/60` on light `cream`/`paper`/`shell` backgrounds (3.12:1–4.11:1 contrast, below 4.5:1 AA).
   - **Missing route-level `loading.tsx` / `error.tsx` boundaries:** Catalogue routes, cart, careers, career detail, product detail error state, and order confirmation relied solely on the root `error.tsx` and had no route-level loading fallback.
   - **Minor SEO polish & test coverage:** Unused `siteUrlConfigured` export in `src/lib/site.ts`, missing `robots: { index: false, follow: false }` on not-found metadata fallbacks in `products/[slug]/page.tsx` and `careers/[slug]/page.tsx`, no unit tests for `demoCareersService` or domain/email structured data, and no Playwright E2E checks for `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `www` redirect, canonicals, OG tags, JSON-LD, or `noindex` routes.
   - **Outdated audit documentation:** Existing reports in `docs/` predated the 3 December 2026 domain, email, and SEO updates.

---

## 3. What Was Implemented

1. **Decoupled presentation and SEO layers from `@/data/*`:**
   - Updated `src/app/page.tsx` to load business details via `services.businessInfo.getBusinessInfo()` alongside `services.catalogue.listProducts()`.
   - Updated `businessSchema(business: BusinessInfo)` in `src/lib/structured-data.ts` to accept `BusinessInfo` as a parameter instead of importing `demoBusinessInfo`, and updated `src/app/layout.tsx` (`RootLayout`) to fetch `services.businessInfo.getBusinessInfo()`.
   - Updated `src/components/careers/job-application-form.tsx` to accept `roles: JobPosition[]` via props, and updated `src/app/careers/page.tsx` and `src/app/careers/[slug]/page.tsx` to load roles exclusively via `services.careers.listOpenRoles()` and `services.careers.getRole(slug)`.
2. **Hardened `demoCareersService` and shared crypto storage helpers:**
   - Added `createShortDemoReference("DS-JOB")` in `src/services/demo/storage.ts` using `globalThis.crypto.getRandomValues` (eliminating `Math.random()`).
   - Updated `src/services/demo/careers.ts` to revalidate all application fields (`roleSlug`, `fullName`, `phone`, `email`, `location`, `experience`, `availability`, optional `currentRole`, optional `http/https` `portfolioUrl`, `message`, `declaration`), check reference uniqueness, tolerate corrupt existing storage payloads via `readLocalRecords`/`restoreApplication`, cap saved records at 20, and surface `SUBMISSION_STORAGE_ERROR` via `writeLocalRecords`.
3. **Hardened `JobApplicationForm` UX and accessibility:**
   - Added `submittingRef` double-submit protection, `maxLength` guards on inputs/textarea, full phone/length validation matching the service boundary, error-banner focus (`submitErrorRef`) on storage/service errors, and high-contrast `text-muted` legend/badge styling.
4. **Fixed low-contrast text classes:**
   - Replaced sub-4.5:1 `text-cocoa/50`, `text-cocoa/55`, and `text-cocoa/60` labels with `text-muted` (`#6f655b`, 5.33:1 on `cream`, 4.86:1 on `shell`) across `src/app/page.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/careers/[slug]/page.tsx`, and `src/components/careers/job-application-form.tsx`.
5. **Added consistent route-level loading & error boundaries:**
   - Created `src/components/layout/route-feedback.tsx` (`RouteLoading` and `RouteError`) and added `loading.tsx` / `error.tsx` across `/restaurant`, `/bakery`, `/bread`, `/cakes`, `/products`, `/products/[slug]` (`error.tsx`), `/cart`, `/careers`, `/careers/[slug]`, and `/order-confirmation`.
6. **Completed SEO refinements & verification:**
   - Removed unused `siteUrlConfigured` from `src/lib/site.ts`.
   - Added `robots: { index: false, follow: false }` to not-found metadata fallbacks in `src/app/products/[slug]/page.tsx` and `src/app/careers/[slug]/page.tsx`.
   - Added unit tests in `src/services/demo/adapters.test.cjs` for `demoCareersService`, `createShortDemoReference`, `site.ts`, `businessInfo`, and `structured-data.ts`.
   - Added end-to-end SEO and business-email tests in `tests/seo.spec.ts`.

---

## 4. Important Files and Components Changed

### Modified
- `src/app/layout.tsx` — made `RootLayout` async and passed `services.businessInfo.getBusinessInfo()` to `businessSchema(business)`.
- `src/app/page.tsx` — switched from direct `demoBusinessInfo` import to `services.businessInfo.getBusinessInfo()`, and upgraded `text-cocoa/60` labels to `text-muted`.
- `src/app/products/[slug]/page.tsx` — added `robots: { index: false, follow: false }` to not-found metadata fallback and upgraded `text-cocoa/55` serving note to `text-muted`.
- `src/app/careers/page.tsx` — passed `roles` prop to `JobApplicationForm`.
- `src/app/careers/[slug]/page.tsx` — removed direct `@/data/careers` imports, loaded `role` and `roles` through `services.careers`, added `noindex` fallback metadata, and upgraded `text-cocoa/60` badge contrast.
- `src/components/careers/job-application-form.tsx` — removed `@/data/careers` import, accepted `roles` prop, added double-submit ref guard, `maxLength` attributes, `submitError` focus target, and contrast fixes.
- `src/lib/site.ts` — removed unused `siteUrlConfigured`.
- `src/lib/structured-data.ts` — removed `@/data/business` import and parameterized `businessSchema(business: BusinessInfo)`.
- `src/services/demo/storage.ts` — added `createShortDemoReference("DS-JOB")` backed by `crypto.getRandomValues`.
- `src/services/demo/careers.ts` — added full server-boundary-style validation, storage helper integration, and corrupt-payload resilience.
- `src/services/demo/adapters.test.cjs` — added 3 unit tests covering careers validation/storage and `dsamsovenandtable.com` / `hello@dsamsovenandtable.com` integration.

### Created
- `src/components/layout/route-feedback.tsx` — shared `RouteLoading` and `RouteError` components.
- `src/app/{restaurant,bakery,bread,cakes,products,cart,careers,careers/[slug],order-confirmation}/loading.tsx` and `error.tsx`, plus `src/app/products/[slug]/error.tsx`.
- `tests/seo.spec.ts` — Playwright verification for `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `www` → apex redirect (`308`), canonical/OG tags, JSON-LD, `hello@dsamsovenandtable.com` links, and `noindex` routes.
- `docs/IMPLEMENTATION-REPORT-2026-12-03.md` — this report.

---

## 5. SEO Improvements

- **Production domain & host canonicalization:** Built-in default `https://dsamsovenandtable.com` in `src/lib/site.ts` (overridable via `NEXT_PUBLIC_SITE_URL` / `SITE_URL`), paired with a permanent `308` redirect from `www.dsamsovenandtable.com` in `next.config.ts`.
- **Environment-aware indexing:** `siteIndexable` enables indexing in production builds while keeping development builds `noindex, nofollow` (and supporting `NEXT_PUBLIC_SITE_INDEXABLE=false` for staging). Private routes (`/cart`, `/checkout`, `/order-confirmation`) and missing product/role fallbacks remain `noindex`.
- **Crawl & metadata endpoints:** Verified `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, per-page canonical links, Open Graph/Twitter cards, and `Restaurant`/`Bakery`, `WebSite`, `Product`, and `BreadcrumbList` JSON-LD using `https://dsamsovenandtable.com` and `hello@dsamsovenandtable.com`.

---

## 6. Accessibility Improvements

- Upgraded readable micro-copy from `text-cocoa/50`, `text-cocoa/55`, and `text-cocoa/60` (failing WCAG AA 4.5:1 on light surfaces) to `text-muted` (5.33:1 on `cream`, 4.86:1 on `shell`).
- Added focus management on submission errors in `JobApplicationForm` (`submitErrorRef` with `role="alert"` and `tabIndex={-1}`), while preserving existing field focus on validation errors.
- Added accessible `role="status"` loading fallbacks and `role="alert"` error recovery views across all remaining App Router segments.
- Retained existing skip link, focus-trapped mobile drawer, `aria-live` status regions, `prefers-reduced-motion: reduce` styles, and `320px`/`375px`/`768px`/`1440px` responsive layouts.

---

## 7. Performance Improvements

- Preserved local Fraunces/Manrope WOFF2 fonts (`next/font/local`) with zero third-party font requests and local AVIF/WebP `next/image` optimization (`minimumCacheTTL: 2,678,400`, `priority` on hero/logo, responsive `sizes`).
- Shared lightweight `RouteLoading` / `RouteError` client UI across route segments instead of duplicating component bundles.
- Production build compiles all 61 static/SSG/dynamic routes cleanly with `poweredByHeader: false`, compression enabled, and security/HSTS headers in `next.config.ts`.

---

## 8. Customer-Experience Improvements

- Consistent loading and recoverable error boundaries across every storefront, catalogue, cart, careers, and confirmation route.
- Prevented accidental duplicate job applications (`submittingRef`) and enforced input length boundaries (`maxLength` + service validation) in `JobApplicationForm`.
- Tolerated corrupt `dsams-demo-job-applications` `localStorage` data without failing valid submissions, and surfaced clear actionable storage warnings.
- Preserved clear demonstration boundaries across cart, checkout, order confirmation, enquiries, and careers so demo records are never mistaken for live orders or transmissions.

---

## 9. Changes Made to Preserve Future Integration Readiness

- Eliminated all remaining direct `@/data/*` imports from UI pages (`src/app/page.tsx`, `src/app/careers/[slug]/page.tsx`), interactive forms (`JobApplicationForm`), and SEO schema builders (`src/lib/structured-data.ts`).
- Every page now consumes data exclusively through the `services` abstraction (`src/services/contracts.ts` and `src/services/index.ts`), keeping the presentation layer decoupled from `src/data/*` and ready for a future BOMI adapter.
- `demoCareersService` now matches `demoOrderService` and `demoEnquiryService` in enforcing validation at the service boundary, using `crypto.getRandomValues` references, and returning immutable cloned DTOs.
- Retained local-only browser behavior with zero BOMI code, database, authentication, payment gateway, or internal admin dashboard.

---

## 10. Tests and Verification Results

| Check | Command | Scope & Outcome |
| --- | --- | --- |
| TypeScript check | `npm run typecheck` | Passed (`tsc --noEmit`, 0 errors) |
| Unit & adapter tests | `npm test` | **46 passed, 0 failed** (enquiry fields, product options, cart/orders/enquiries/menu/careers adapters, `site.ts`, `structured-data.ts`) |
| Checkout validation unit tests | `npm run test:checkout` | **7 passed, 0 failed** |
| Production build | `npm run build` | Passed; **61/61** routes/pages built (`/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, 35 product pages, 8 career pages, and all core routes) |
| Full Playwright E2E suite | `npm run test:e2e -- --workers=2` | **160 passed, 2 expected skips** (mobile-drawer tests skipped on desktop), 3 failed in initial `tests/seo.spec.ts` root trailing-slash check (`https://dsamsovenandtable.com` vs `https://dsamsovenandtable.com/`) |
| Playwright SEO suite (after fix) | `npm run test:e2e -- tests/seo.spec.ts` | **9 passed, 0 failed** across `mobile-375`, `tablet-768`, and `desktop-1440` |
| Linting | N/A | **Not run** — `package.json` has no `lint` script and `eslint` is not installed in `node_modules` |

---

## 11. Information or Decisions Still Required from You

Technical domain/email integration is complete, but final business content cannot be invented and requires your confirmation:

1. **Brand story & identity:** Approved About-page story (replacing `proposedStory` in `src/app/about/page.tsx`), final logo usage rules, and official social media URLs.
2. **Confirmed menu & catalogue:** Final product/dish names, descriptions, portions, options, prices, and allergen/ingredient/dietary declarations.
3. **Approved photography:** Real premises, kitchen, staff, and dish/cake/bread photos with cleared usage rights (replacing the illustrative assets listed in `docs/ASSETS.md`).
4. **Operations & fulfilment:** Confirmed opening hours, exact map coordinates/pin, delivery zones, delivery fees, cut-off times, and collection policies.
5. **Careers approval:** Sign-off on all 8 role specifications, employment terms, salary disclosure policy, and candidate privacy notice.
6. **Legal & analytics:** Privacy Policy, Terms & Conditions, Refund/Cancellation Policy, Delivery Policy, and whether analytics/cookie consent should be added.
7. **Live backend & payment choices:** Payment provider selection (e.g., Moniepoint), BOMI API contract review, and operational ownership for orders, enquiries, and applications.

---

## 12. Anything Remaining Before Public Launch

- **Replace demonstration copy & placeholders:** Remove `"Frontend demonstration"` banners, `"Sample imagery"` / `"Demonstration photography"` badges, `"Sample hours only"`, `"Map preview"` placeholders, and `"Proposed story"` disclaimers once real content above is approved.
- **Connect real backend / BOMI services:** Implement server-side API routes/actions and BOMI adapters for authoritative pricing, stock, real order submission, hosted payment collection + webhooks, real enquiry/application delivery, spam/rate-limit protection, and secure order lookup (`docs/FUTURE-BOMI-INTEGRATION.md`).
- **Pre-launch QA & hygiene:**
  - Configure ESLint (`npm run lint`) if required by CI/deployment standards.
  - Perform a manual WCAG 2.2 AA & screen-reader audit (VoiceOver/NVDA/TalkBack) and physical mobile device testing.
  - Run Core Web Vitals / Lighthouse checks on the deployed domain (`https://dsamsovenandtable.com`).
  - Verify DNS, TLS/HTTPS, and `www.dsamsovenandtable.com` → `https://dsamsovenandtable.com` redirect on your hosting platform, and optionally add `192×192` / `512×512` PNG icons to `src/app/manifest.ts`.
