# D Sams Oven & Table — Post-Deployment Technical Audit and BOMI Integration Readiness

**Date:** 3 December 2026  
**Target Domain Inspected:** `https://dsamsovenandtable.com` (and `http://dsamsovenandtable.com`, `https://www.dsamsovenandtable.com`)  
**Repository Commit Inspected:** `29cec7d` (`main`)  
**Scope:** Independent assessment of the live deployed website and underlying Next.js codebase. No application code, configuration, deployment, or BOMI system was modified.

---

## 1. Executive Summary

The deployed website at **https://dsamsovenandtable.com** is live on Vercel, serves HTTPS cleanly with canonical `http://` and `www.` → apex `308` redirects, passes all functional demonstration journeys (catalogue browsing, search/filtering/sorting, option pricing, unified cart persistence, fictitious guest checkout, local order confirmation and deletion, enquiries, and careers), and shows **zero runtime console errors, zero failed subresource requests, zero broken images after scroll, zero horizontal layout overflow** across `1440px`, `768px`, and `375px`, and **zero known npm dependency vulnerabilities** (`npm audit`).

**However, the website is NOT ready for live commercial transactions or real customer submissions.**

While the storefront UI and browser-only simulation are polished, three realities separate the current deployment from a real production business site:
1. **All operational flows remain local-only (`localStorage`):** Checkout, enquiries, and job applications save only inside the visitor's browser. Nothing reaches D Sams, and no payments, stock checks, reservations, or notifications occur.
2. **Unconfirmed business content and placeholder assets:** Opening hours, product prices, descriptions, allergens, photography rights, brand story, exact map coordinates, social links, and legal/policy pages still carry demonstration framing and await owner sign-off.
3. **Production-hardening and BOMI-seam gaps remain:** There is no `Content-Security-Policy` header, no ESLint/lint gate, client components bundle `src/data/*` through `src/services/index.ts`, `/contact` and `/enquiries` opt out of static edge caching due to server `searchParams`, `/sitemap.xml` is static rather than revalidated, and the service contracts lack quote, idempotency, order access token, and live status constructs required before connecting BOMI.

**Bottom line:** Keep the existing Next.js frontend and architecture. Address the repository hygiene, CSP/header hardening, caching/LCP optimizations, and service-boundary refinements in the standalone frontend while gathering owner-approved content—and wait for an agreed BOMI API contract before implementing live commerce, inventory, payments, or data transmission.

---

## 2. Live Website Review

### 2.1 How the Live Site Was Tested

- **HTTP & Redirect Probing (`curl -sI` / `curl -s`):** Inspected `http://dsamsovenandtable.com`, `https://www.dsamsovenandtable.com`, `https://dsamsovenandtable.com`, `/robots.txt`, `/sitemap.xml`, and `/manifest.webmanifest`.
- **Headless Chrome Inspection (Playwright):** Loaded **18 routes** across **3 viewports** (`desktop-1440` 1440×1000, `tablet-768` 768×1024, `mobile-375` 375×812), plus scrolled image verification, Core Web Vitals (`LCP`, `CLS`) measurement on mobile, and interactive customer journeys using fictitious data (`Demo Guest`, `00000000000`, `guest@example.test`, `applicant@example.test`).
- **Scope Limitation / Unverified Areas:** The built-in interactive browser agent hit a quota limit (`RESOURCE_EXHAUSTED` / HTTP 429), so live inspection was carried out via headless Chrome (Playwright) and `curl` rather than manual interactive browsing. Physical mobile devices, assistive technology/screen readers (VoiceOver/NVDA/TalkBack), throttled 3G networks, and real backend/BOMI transactions could not be tested.

### 2.2 Live Route & Viewport Matrix (Verified)

All 17 valid routes returned HTTP `200`, and the unknown path returned HTTP `404` with the custom `"Not on the menu."` page and `noindex`. Across all 54 route × viewport checks:
- **Console errors:** `0` on all 200 routes (only the expected browser `404` resource log on `/nonexistent-page-404-check`).
- **Uncaught page errors (`pageerror`):** `0`.
- **Failed network requests (`requestfailed`) / 4xx–5xx subresources:** `0`.
- **Horizontal overflow (`scrollWidth - clientWidth`):** `0 px` on every route at `1440px`, `768px`, and `375px`.
- **Heading structure:** Exactly `1` `<main> <h1>` on every route.

| Route | HTTP | Canonical & Robots Meta | Desktop / Mobile TTFB | Desktop / Mobile FCP |
| --- | --- | --- | --- | --- |
| `/` | 200 | `https://dsamsovenandtable.com` (`index, follow`) | 82 ms / 77 ms | 1264 ms / 752 ms |
| `/restaurant` | 200 | `.../restaurant` (`index, follow`) | 82 ms / 178 ms | 336 ms / 360 ms |
| `/bakery` | 200 | `.../bakery` (`index, follow`) | 83 ms / 80 ms | 328 ms / 252 ms |
| `/bread` | 200 | `.../bread` (`index, follow`) | 89 ms / 425 ms | 272 ms / 668 ms |
| `/cakes` | 200 | `.../cakes` (`index, follow`) | 76 ms / 86 ms | 328 ms / 248 ms |
| `/products` | 200 | `.../products` (`index, follow`) | 78 ms / 82 ms | 424 ms / 264 ms |
| `/products/party-jollof-rice` | 200 | `.../products/party-jollof-rice` (`index, follow`) | 82 ms / 83 ms | 300 ms / 260 ms |
| `/products/wedding-and-event-cake` | 200 | `.../products/wedding-and-event-cake` (`index, follow`) | 74 ms / 81 ms | 208 ms / 220 ms |
| `/about` | 200 | `.../about` (`index, follow`) | 78 ms / 84 ms | 204 ms / 252 ms |
| `/contact` | 200 | `.../contact` (`index, follow`) | 144 ms / 77 ms | 840 ms / 708 ms |
| `/enquiries` | 200 | `.../enquiries` (`index, follow`) | 145 ms / 84 ms | 724 ms / 544 ms |
| `/careers` | 200 | `.../careers` (`index, follow`) | 76 ms / 84 ms | 260 ms / 288 ms |
| `/careers/baker` | 200 | `.../careers/baker` (`index, follow`) | 76 ms / 82 ms | 244 ms / 276 ms |
| `/cart` | 200 | `.../cart` (`noindex, nofollow`) | 80 ms / 86 ms | 204 ms / 192 ms |
| `/checkout` | 200 | `.../checkout` (`noindex, nofollow`) | 80 ms / 80 ms | 184 ms / 220 ms |
| `/order-confirmation` | 200 | `.../order-confirmation` (`noindex, nofollow`) | 81 ms / 76 ms | 192 ms / 244 ms |
| `/order-confirmation/DS-DEMO-MISSING` | 200 | `.../order-confirmation` (`noindex, nofollow`) | 76 ms / 80 ms | 648 ms / 516 ms |
| `/nonexistent-page-404-check` | 404 | `https://dsamsovenandtable.com` (`noindex`) | 76 ms / 80 ms | 176 ms / 568 ms |

### 2.3 Live Customer Journeys & Links Verified

- **Homepage links:** All 27 unique `href` values on `/` (`#main-content`, all section/product/footer links, `tel:+2347048311757`, `mailto:hello@dsamsovenandtable.com`) resolved cleanly (`200`).
- **Search, filter, and sort (`/restaurant`):** `18` initial cards → `4` when filtered to `Breakfast` → `2` when searched for `Jollof`.
- **Product options, cart & persistence (`/products/party-jollof-rice` → `/cart`):** Selecting `Grilled fish` + `Large` and adding to order populated `/cart` (`1` item) and survived a full page reload (`1` item).
- **Checkout & confirmation (`/checkout` → `/order-confirmation/DS-DEMO-...`):** Prefilling fictitious details, reviewing, acknowledging, and submitting created a local `DS-DEMO-` confirmation page; clicking `"Delete saved demo orders"` → `"Yes, delete demo orders"` displayed `"Saved demo orders deleted."`.
- **Enquiries (`/enquiries?type=custom-cake`):** Saved locally with a `DS-ENQ-` reference.
- **Careers (`/careers/baker`):** Submitted locally with reference `DS-JOB-804D36`.
- **Mobile navigation (`375×812`):** Drawer opened, navigated to `/bread`, and closed cleanly.
- **Image decoding after scroll:** Scrolling through `/`, `/restaurant`, `/bakery`, and `/products` resulted in `0` broken images and `0` failed image requests (`/_next/image?...` served cleanly). *(Note: Before scrolling, lazy-loaded below-the-fold images report `naturalWidth === 0` by design.)*

### 2.4 Live Content & Operational Observations

Everything that *looks* like a live business action is clearly labelled as a demonstration, **which is honest and appropriate for now**, but highlights what cannot ship commercially yet:
- Top announcement bar (`"Frontend demonstration · Sample menu, pricing and ordering"`), footer notice (`"Frontend demonstration. No orders, payments or enquiries are transmitted from this preview."`), `"Sample imagery"` / `"Demonstration photography"` badges, `"Sample hours only"`, decorative `"Map preview"` boxes, and `"Proposed story · editable draft"` on `/about`.
- Product imagery relies on illustrative stock/reference photos (`docs/ASSETS.md`), where some filenames do not match the visible dish (e.g., `vegetable-soup.jpg` illustrates grilled chicken & couscous).

---

## 3. Frontend Functionality and UX Findings

1. **Demonstration safety vs. production transition:** Every form (`CheckoutPage`, `EnquiryForm`, `JobApplicationForm`) requires an explicit demonstration acknowledgement checkbox and fictitious data (`checkout-page.tsx`, `enquiry-form.tsx`, `job-application-form.tsx`). These warnings must remain until real transmission exists, then be replaced deliberately—not silently deleted.
2. **Checkout timing edge case (`checkout-validation.ts`):** Scheduled timing (`datetime-local`) is validated against `new Date(fields.scheduledTime).getTime() <= now` in browser local time (`checkout-validation.ts:35`), without business opening-hour constraints or lead-time buffers (e.g., custom cakes vs. bread). Acceptable for demo; needs slot rules from BOMI later.
3. **Cart quick-add feedback (`CartProvider`):** Adding items triggers a bottom toast with `"View cart →"` and `aria-live="polite"`. Removing items in `CartPage` moves focus cleanly to the next Remove button or `#empty-cart-heading`.
4. **Enquiry query prefill recovery (`enquiry-fields.ts`):** Invalid `?type=` or `?product=` query parameters safely fall back with visible explanatory notices rather than crashing or silencing user context.
5. **Careers reference format vs. order/enquiry references (`storage.ts`):** `createDemoReference` generates 128-bit hex references (`DS-DEMO-...`, `DS-ENQ-...`), whereas `createShortDemoReference("DS-JOB")` generates 24-bit (`6` hex character) references (`DS-JOB-XXXXXX`). Both use `crypto.getRandomValues` cleanly for local storage; for live BOMI records, the server must issue canonical IDs/references.
6. **No customer-facing order status tracker or legal pages:** `/privacy`, `/terms`, `/refunds`, and `/allergens` do not exist yet, and `/order-confirmation` only inspects `localStorage` on the same browser/origin.

---

## 4. Frontend Architecture Review

### 4.1 Strengths Observed
- **Clean Next.js App Router structure:** Clear route separation across 17 route patterns and 61 build outputs (`src/app/**`).
- **Centralised domain types (`src/types/index.ts`, `src/types/careers.ts`):** Integer `kobo` pricing (`Currency = "NGN"`) prevents floating-point currency bugs.
- **No direct `@/data/*` leaks in pages/components:** Verified that `src/app/page.tsx`, `src/app/careers/[slug]/page.tsx`, `src/lib/structured-data.ts`, and `src/components/careers/job-application-form.tsx` all consume data via `services` or props rather than importing `src/data/*` directly.
- **Consistent shared UI primitives:** `ProductCard`, `ProductGrid`, `CatalogueBrowser`, `QuantitySelector`, `RouteLoading`/`RouteError`, and `Button`/`ButtonLink` avoid duplication.

### 4.2 Architectural Debt & Friction Points
1. **Dynamic SSR forced on `/contact` and `/enquiries`:** Both `src/app/contact/page.tsx` and `src/app/enquiries/page.tsx` accept `searchParams: Promise<EnquiryQuery>` in their Server Component pages, forcing dynamic SSR (`ƒ`) on every request even when no query string is supplied. Moving `useSearchParams()` into a small client wrapper inside `<Suspense>` would allow static/ISR edge caching for both pages.
2. **Client bundles include static data via `src/services/index.ts`:** `"use client"` components (`CartProvider`, `CheckoutPage`, `ConfirmationPage`, `EnquiryForm`, `JobApplicationForm`) import `services` from `@/services`, pulling `src/services/demo/*` and therefore all of `src/data/products.ts`, `src/data/business.ts`, and `src/data/careers.ts` into browser JavaScript chunks. While harmless for the local demo, a real BOMI adapter cannot safely live in client-imported `services/index.ts` without splitting client-callable HTTP proxies from server-only BOMI adapters.
3. **Repository and tooling hygiene:**
   - **No linting configured:** `package.json` has no `lint` script and ESLint is not installed in `node_modules`.
   - **Node ESM module-type warning:** Running `npm test` prints `[MODULE_TYPELESS_PACKAGE_JSON]` warnings because `package.json` omits `"type": "module"` while `.ts` files use ES module syntax.
   - **Large QA archive tracked in Git:** `qa-evidence-2026-12-01-controlled/` (496 MB on disk, 878 files including two ~20 MB `.zip` archives) is committed in `29cec7d` and omitted from `.gitignore`, inflating `.git/` to 186 MB.
   - **`.env.example` in `.gitignore`:** `.gitignore` line 11 lists `.env.example`, preventing the sample env template from being tracked in Git.
   - **Mixed root artefacts:** Raw WhatsApp/logo source files (`WhatsApp Image *.jpeg`, `DSams Logo.jpg`, `DSams Logo.png`, `buildInstruction.txt`) sit in the repository root alongside `public/images/`.

---

## 5. Existing Backend and Service-Layer Review

### 5.1 Current Service Inventory (`src/services/contracts.ts`, `src/services/index.ts`)

No real backend, API routes (`src/app/api/*`), Server Actions, database, auth, or external integrations exist. `src/services/index.ts` binds seven interfaces (`DemoServiceContainer`) to browser/in-memory implementations under `src/services/demo/`:

| Interface | Current Adapter | Storage / Validation Behaviour |
| --- | --- | --- |
| `ProductCatalogService` | `demoProductCatalogue` | Returns `structuredClone` of `demoProducts` & `demoCategories`; filters in memory. |
| `MenuService` | `demoMenuService` | Filters `demoProducts` to `kind === "restaurant" \| "drink"`. |
| `CartService` | `demoCartService` | Persists `dsams-demo-cart-items` / `id` / `updated-at` in `localStorage`; falls back to in-memory cart with `CART_STORAGE_WARNING`; rebuilds/reprices lines via `rebuildCartItems` on load & persist. |
| `OrderService` | `demoOrderService` | Revalidates & reprices items/delivery via `rebuildOrder` (never trusting client prices); creates `DS-DEMO-` crypto ref; stores up to 20 orders in `dsams-demo-orders`. |
| `CustomerEnquiryService` | `demoEnquiryService` | Validates customer, type, event date, servings, message; creates `DS-ENQ-` crypto ref; stores up to 30 enquiries in `dsams-demo-enquiries`. |
| `BusinessInfoService` | `demoBusinessInfoService` | Returns `structuredClone(demoBusinessInfo)`. |
| `CareersService` | `demoCareersService` | Lists/clones 8 roles; revalidates applications; creates `DS-JOB-` crypto ref; stores up to 20 applications in `dsams-demo-job-applications`. |

### 5.2 Boundary Assessment
- **What is strong:** Client-tampered cart/order item prices and option deltas are already rejected and recalculated from catalogue IDs (`src/lib/cart-helpers.ts`, `src/services/demo/orders.ts`), and `structuredClone` prevents callers from mutating cached arrays.
- **What still needs correction for API replacement:**
  1. **Uniform error taxonomy:** Demo services throw plain `Error` messages with prose strings. Future API adapters need typed error codes (e.g. `NETWORK_UNAVAILABLE`, `VALIDATION_ERROR`, `PRICE_CHANGED`, `OUT_OF_STOCK`, `RATE_LIMITED`, `UNAUTHORIZED`) so UI components can render structured recovery (such as re-quoting changed prices).
  2. **Server vs. client service split:** Currently one `services` singleton is imported by both Server Components and `"use client"` components. Splitting server-side read/write boundaries (Next.js Route Handlers / Server Actions) from client-side calls is necessary before BOMI credentials or private APIs are introduced.
  3. **Authoritative identifiers & relationships:** `Product.variations` uses option IDs with `priceDelta` rather than canonical BOMI variant/SKU IDs; `OpeningHours` is display-only `{ days, hours }`; `DeliveryOption` hardcodes `"collection" | "delivery"` with a single flat `charge`.

---

## 6. Security Findings

### 6.1 Verified Security Posture
- **Dependency vulnerabilities:** `npm audit --json` reported **0 vulnerabilities** (0 low/moderate/high/critical across 110 dependencies).
- **Exposed secrets / credentials:** None found. All `.env*` secret patterns are ignored, `.env.example` contains only `NEXT_PUBLIC_SITE_URL`, and no API keys or backend URLs exist in client or server bundles.
- **HTTP security headers (verified on live `https://dsamsovenandtable.com`):**
  - `strict-transport-security: max-age=63072000; includeSubDomains; preload`
  - `x-frame-options: SAMEORIGIN`
  - `x-content-type-options: nosniff`
  - `referrer-policy: strict-origin-when-cross-origin`
  - `permissions-policy: camera=(), microphone=(), geolocation=(), payment=()`
  - `x-powered-by` header suppressed (`poweredByHeader: false`).
- **XSS / JSON-LD safety:** `src/components/seo/json-ld.tsx` escapes `<` (`\u003c`); user input is rendered via React JSX text nodes without `dangerouslySetInnerHTML`.
- **Error leakage:** Custom `error.tsx` and `not-found.tsx` boundaries do not render stack traces or internal environment info.

### 6.2 Security Gaps & Risks
1. **Missing `Content-Security-Policy` (CSP) header (Live & `next.config.ts`):** Live HTTP responses omit `Content-Security-Policy`. Without CSP (`default-src 'self'`, `script-src`, `img-src`, `frame-ancestors 'self'`, `object-src 'none'`), any future third-party script or XSS bug has unrestricted browser capability.
2. **`access-control-allow-origin: *` on HTML responses (Live Vercel header):** Observed `access-control-allow-origin: *` on `https://dsamsovenandtable.com` HTML responses. While harmless for public static pages today, any future authenticated or user-specific SSR/API routes must not inherit permissive wildcard CORS.
3. **Unencrypted `localStorage` PII risk (`orders`, `enquiries`, `job-applications`):** Demo records remain unencrypted in `localStorage` without automatic TTL/expiry. Although the UI warns users to enter fictitious data only, real visitors sometimes ignore warnings and enter real phone numbers, emails, or addresses on shared devices.
4. **No bot/spam/rate-limit protection on forms:** Expected while local-only, but `EnquiryForm`, `JobApplicationForm`, and `CheckoutPage` cannot be pointed at a live endpoint without server-side rate limiting and anti-abuse controls (e.g., Turnstile/reCAPTCHA + server validation).
5. **No authentication / guest token on `OrderService.getOrder(reference)`:** Looking up an order solely by URL path `/order-confirmation/[reference]` is safe only when data stays in the caller's own `localStorage`. On a real backend, a reference alone is insufficient authorization without a signed guest access token or authenticated session.

---

## 7. SEO, Accessibility and Performance Findings

### 7.1 SEO (Verified Live)
- **Domain, redirects & indexing:** `http://dsamsovenandtable.com` and `https://www.dsamsovenandtable.com` both return `308 Permanent Redirect` to `https://dsamsovenandtable.com/`. Public pages emit `index, follow` and accurate canonicals/`og:url`; `/cart`, `/checkout`, and `/order-confirmation` emit `noindex, nofollow`.
- **`/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`:** All return HTTP `200`. `sitemap.xml` includes **53 `<loc>` URLs** (core routes, 35 products, 8 careers) and excludes private transactional routes.
- **Remaining SEO gaps:**
  - `src/app/sitemap.ts` is statically generated at build time (`○ (Static)`); once BOMI manages products/roles, it must revalidate dynamically.
  - `src/lib/structured-data.ts` includes `"Frontend demonstration"` / `"Illustrative demonstration product"` in `disambiguatingDescription` and omits `openingHoursSpecification` (correct while unconfirmed; must be updated at commercial launch).
  - `src/app/manifest.ts` includes only `/favicon.ico` (`sizes: "any"`) without `192×192` / `512×512` PNG app icons for Android/PWA installability.

### 7.2 Accessibility
- **Verified strengths:** Skip link (`#main-content`), single `h1` per route, semantic landmarks, mobile drawer focus-trap + Escape + focus restore, `aria-live` status updates, form error focus management, `prefers-reduced-motion: reduce`, and contrast fixes on `text-cocoa/50`–`60` labels (`text-muted` ≥ 4.86:1).
- **Remaining gaps:**
  - `JobApplicationForm` focuses the first invalid input on validation error rather than an error-summary heading (whereas `CheckoutPage` and `EnquiryForm` focus their error-summary alert).
  - **No manual WCAG 2.2 AA or screen-reader audit** (VoiceOver/NVDA/TalkBack) has been conducted yet.

### 7.3 Performance (Measured Live)
- **TTFB & Caching:** Static edge-cached routes achieved **74–89 ms TTFB** (`x-vercel-cache: HIT`) on most requests. Dynamic SSR routes `/contact` and `/enquiries` showed slower initial document/paint timings (**144–145 ms TTFB**, **724–840 ms FCP** desktop vs **204–424 ms FCP** on static routes).
- **Layout stability & transfer weight:** `CLS` measured **`0`** on `/`, `/restaurant`, and `/products/party-jollof-rice` on mobile. Lazy loading kept initial `/products` payload down to ~32 KB (mobile) / ~68 KB (desktop).
- **Mobile LCP on Homepage (`3124 ms`):** Cold mobile (`375×812`) `LCP` on `/` measured **`3124 ms`** (above the `2500 ms` Good Core Web Vitals threshold; `CLS: 0`), while `/restaurant` measured `284 ms` and `/products/party-jollof-rice` measured `348 ms`. Likely contributors on `/`:
  1. `src/app/page.tsx:310` passes `priorityCount={2}` to `<ProductGrid products={bestsellers} ... />` even though the Bestsellers grid sits well below the fold on mobile—preloading two extra offscreen images in competition with the hero `hero-bread.jpg` LCP image.
  2. `src/app/page.tsx` renders 26 images across 10 sections, and `public/images/` contains un-precompressed source JPEGs up to `1.54 MB` (`cinnamon-rolls.jpg`) and `997 KB` (`suya.jpg`) which Vercel's `/_next/image` optimizer must transcode on cold cache misses.

---

## 8. Production Deployment Findings

- **Hosting & CDN:** Deployed on **Vercel** (`server: Vercel`, edge region `cpt1`, `x-vercel-cache: HIT`/`MISS`).
- **HTTPS & Canonical Redirects:** Valid TLS active; `http://` and `www.` both `308`-redirect cleanly to `https://dsamsovenandtable.com/`. (The earlier `ERR_TOO_MANY_REDIRECTS` loop is resolved on live production.)
- **Environment separation:** `siteIndexable` defaults to `true` only when `NODE_ENV === "production"` unless overridden via `NEXT_PUBLIC_SITE_INDEXABLE`. Preview deployments on Vercel (which also run with `NODE_ENV === "production"`!) **must set `NEXT_PUBLIC_SITE_INDEXABLE="false"`** and `NEXT_PUBLIC_SITE_URL` in Vercel Preview environment settings so staging/preview URLs are not indexed by search engines under the production canonical domain.
- **RootLayout caching caveat:** `RootLayout` (`src/app/layout.tsx`) awaits `services.businessInfo.getBusinessInfo()`. This stays statically cacheable today, but if `businessInfo` later fetches uncached BOMI data without Next.js cache tags / revalidation, every route in the app would degrade to uncached dynamic SSR.

---

## 9. Future BOMI Integration-Readiness Assessment

### 9.1 Readiness Against Future Requirements

| Future Requirement | Current Frontend Readiness | What Must Change Before / During Integration |
| --- | --- | --- |
| Published products & categories | **Ready at interface seam** (`ProductCatalogService`, `MenuService`) | Add pagination/cursor/search params if catalogue grows; map BOMI SKU/variant IDs and allergens; make `/sitemap.xml` revalidate. |
| Authoritative prices & availability | **UI recalculates from local data** (`unitPriceFor`, `productPriceRange`) | Stop trusting client bundle `demoProducts`; read live prices/availability from BOMI via server/cached API; add `"out-of-stock"` / unavailable cart reconciliation UI. |
| Checkout quote | **Missing from `contracts.ts`** | Add `quoteOrder` / `repriceCart` contract returning server-calculated subtotal, delivery fee, tax/charges, valid fulfilment slots, and price-change diff warnings. |
| Order submission & reference | **Partially ready** (`OrderService.createOrder`, `CreateOrderInput`) | Add `idempotencyKey`, `quoteId`/`revision`, `consentVersion`; handle duplicate-submission / timeout retries without double ordering. |
| Order confirmation & status | **Demo-only** (`status: "demonstration"`, same-browser `localStorage`) | Add real `OrderStatus` union, guest access token (never raw reference alone), and server-rendered/authenticated order lookup. |
| Enquiries & careers routing | **Interface ready** (`submitEnquiry`, `submitApplication`) | Move behind server Route Handlers/Actions with anti-bot protection (Turnstile/rate limiting), candidate CV upload/storage strategy, and retention/privacy consent. |
| Customer notifications | **Not represented** | Driven by BOMI backend after order/enquiry events; website only captures verified contact preferences and displays honest confirmation copy. |
| Unavailable BOMI / degraded mode | **Basic `error.tsx` boundaries only** | Add structured service error codes, retry/backoff on reads, stale-while-revalidate caching for catalogue reads, and explicit fail-closed checkout/enquiry notices when BOMI is down (never fake local success). |

### 9.2 What Can Be Prepared Now vs. What Must Wait for BOMI Contract

- **Can prepare independently now:** Server-vs-client service directory split (`services/server` vs `services/client` / Route Handlers), typed error classes/codes in `contracts.ts`, converting `/contact` and `/enquiries` to static-friendly client `useSearchParams` shells, removing `priorityCount={2}` on below-the-fold homepage cards, CSP header, ESLint setup, and cleaning `qa-evidence-2026-12-01-controlled/` from Git history.
- **Must wait for BOMI API contract:** Exact DTO schemas, endpoint paths, authentication/HMAC/token format, SKU/variant pricing semantics (deltas vs absolute), delivery zone & slot schemas, payment redirect/webhook lifecycle (e.g., Moniepoint), and order status state machine.

---

## 10. Prioritised Recommendations (P0–P3)

### P0 — Critical (Immediate Attention)

1. **Ensure Vercel Preview deployments do not index or impersonate production**
   - **Evidence:** `src/lib/site.ts:39-45` (`siteIndexable = process.env.NODE_ENV === "production"` when `NEXT_PUBLIC_SITE_INDEXABLE` is unset). Vercel Preview builds run with `NODE_ENV === "production"`.
   - **Why it matters:** Without explicit Preview env vars, any `*.vercel.app` preview branch emits `index, follow` and canonicals pointing to `https://dsamsovenandtable.com` or exposes unreleased previews to search engines.
   - **Recommended correction:** In Vercel Project Settings → Environment Variables (Preview scope only), set `NEXT_PUBLIC_SITE_INDEXABLE=false` (and preview `NEXT_PUBLIC_SITE_URL` if applicable), or check `process.env.VERCEL_ENV === "preview"` in `src/lib/site.ts`.
   - **Dependency:** Independent (repo + Vercel hosting config).

2. **Add a `Content-Security-Policy` (CSP) header**
   - **Evidence:** `next.config.ts:3-11` and live HTTP headers on `https://dsamsovenandtable.com` lack `Content-Security-Policy`.
   - **Why it matters:** CSP is the primary browser defense against XSS and unauthorized script injection before accepting any customer data or payment redirects.
   - **Recommended correction:** Add a baseline `Content-Security-Policy` (or `Content-Security-Policy-Report-Only` first to verify Next.js inline hydration scripts) in `next.config.ts`.
   - **Dependency:** Independent (can be updated later if payment/analytics scripts are added).

### P1 — Important (Before Accepting Real Customers or Commercial Launch)

3. **Replace all unconfirmed demonstration content, pricing, hours, and placeholder photos**
   - **Evidence:** `src/data/business.ts`, `src/data/products.ts`, `src/data/careers.ts`, `src/app/about/page.tsx` (`proposedStory`), `src/components/layout/site-header.tsx`, `site-footer.tsx`, `docs/ASSETS.md`.
   - **Why it matters:** Live customers cannot legally or operationally rely on sample prices, unconfirmed hours, decorative maps, or unverified stock/WhatsApp photos.
   - **Recommended correction:** Collect owner-approved facts (Section 12), replace data/images centrally, add `openingHoursSpecification` and remove `"Frontend demonstration"` from `src/lib/structured-data.ts`, and remove demo banners only after backend delivery is live.
   - **Dependency:** Business owner content approval (and BOMI for live prices/availability).

4. **Publish legal & food-safety pages**
   - **Evidence:** No `/privacy`, `/terms`, `/refunds`, `/delivery`, or `/allergens` routes exist in `src/app/`.
   - **Why it matters:** Required under Nigerian data-protection (NDPA) and consumer-protection expectations before collecting real customer PII, job applications, or payments.
   - **Recommended correction:** Add owner-approved legal/allergen pages and link them in `SiteFooter` and form consent notices.
   - **Dependency:** Business owner legal sign-off.

5. **Add `localStorage` demo TTL/banner hygiene & clear privacy boundaries**
   - **Evidence:** `src/services/demo/orders.ts`, `enquiries.ts`, `careers.ts`, `cart.ts` store unencrypted records indefinitely in `localStorage`.
   - **Why it matters:** Visitors on shared devices who ignore fictitious-data warnings leave phone numbers, emails, and addresses persisted indefinitely.
   - **Recommended correction:** Add an optional TTL/expiry check on demo storage restoration and surface a clear `"Clear all demo data"` action in `/enquiries` and `/careers` (matching `/order-confirmation`).
   - **Dependency:** Independent (while demo mode remains active).

6. **Split client-callable vs. server-only service boundaries**
   - **Evidence:** Client components (`CartProvider`, `CheckoutPage`, `ConfirmationPage`, `EnquiryForm`, `JobApplicationForm`) import `services` directly from `@/services/index.ts`.
   - **Why it matters:** Prevents putting BOMI credentials or internal APIs into browser JS when live adapters replace `src/services/demo/*`.
   - **Recommended correction:** Separate `services` into server-only adapters (used by Server Components, Route Handlers, and Server Actions) and client-safe transport callers, keeping `DemoServiceContainer` intact until BOMI endpoints exist.
   - **Dependency:** Independent prep now; finalized with BOMI integration.

### P2 — Improvements (Quality, Performance, SEO, Accessibility & Hygiene)

7. **Make `/contact` and `/enquiries` statically prerenderable**
   - **Evidence:** `src/app/contact/page.tsx:18` and `src/app/enquiries/page.tsx:18` await `searchParams`, forcing dynamic SSR (`ƒ`) on Vercel (`FCP` 724–840 ms desktop vs 204–424 ms on static routes).
   - **Why it matters:** Converting `EnquirySection` / query prefill to read `useSearchParams()` inside a `<Suspense>` boundary lets Vercel serve both pages from edge cache (`HIT`) with ~75 ms TTFB and much faster mobile FCP.
   - **Recommended correction:** Remove `searchParams` prop from `/contact` and `/enquiries` pages and read query params client-side in `EnquirySection`/`EnquiryForm`.
   - **Dependency:** Independent.

8. **Optimize homepage mobile LCP (`3124 ms` → < `2500 ms`)**
   - **Evidence:** Live mobile (`375×812`) LCP on `/` measured `3124 ms`. `src/app/page.tsx:310` sets `priorityCount={2}` on the below-the-fold `bestsellers` `ProductGrid`.
   - **Why it matters:** Preloading offscreen product images competes with the above-the-fold hero image (`hero-bread.jpg`) on slower mobile connections.
   - **Recommended correction:** Remove `priorityCount={2}` on the below-the-fold homepage Bestsellers grid so only `Logo` and `hero-bread.jpg` have `priority`, and compress/downscale oversized source assets in `public/images/` (e.g., `cinnamon-rolls.jpg` at 1.54 MB) before launch.
   - **Dependency:** Independent.

9. **Remove `qa-evidence-2026-12-01-controlled/` (496 MB) from Git & fix `.gitignore` `.env.example` entry**
   - **Evidence:** `git ls-files qa-evidence-2026-12-01-controlled` shows `878` tracked files (496 MB on disk, 186 MB `.git/`); `.gitignore:11` blocks `.env.example`.
   - **Why it matters:** Slows `git clone`/`git push` and risks future HTTP 400 push errors; `.env.example` should be committed as documentation.
   - **Recommended correction:** Add `qa-evidence-2026-12-01-controlled/` to `.gitignore`, remove `.env.example` from `.gitignore`, untrack `qa-evidence-2026-12-01-controlled` via `git rm -r --cached`, and clean history/branch before team collaboration. Also consider archiving root `WhatsApp Image *.jpeg` / `buildInstruction.txt` out of the repo root.
   - **Dependency:** Independent.

10. **Add ESLint (`npm run lint`), fix Node ESM warning, and align `JobApplicationForm` error focus**
    - **Evidence:** `package.json` has no `lint` script or ESLint dependency; `npm test` emits `[MODULE_TYPELESS_PACKAGE_JSON]` warnings; `JobApplicationForm` focuses only the first field rather than an alert summary.
    - **Why it matters:** Automated linting catches React hook, accessibility (`eslint-plugin-jsx-a11y`), and Next.js (`eslint-config-next`) regressions in CI.
    - **Recommended correction:** Install `eslint` + `eslint-config-next`, add `"lint"` script to `package.json`, resolve Node module-type warning cleanly, and perform a formal WCAG 2.2 AA + screen-reader audit.
    - **Dependency:** Independent.

11. **Add PNG PWA icons to `src/app/manifest.ts` and dynamic revalidation strategy for `sitemap.ts`**
    - **Evidence:** `src/app/manifest.ts:17-23` includes only `/favicon.ico`; `src/app/sitemap.ts` is built statically (`○`).
    - **Why it matters:** Proper `192×192` / `512×512` PNG icons improve mobile installability/bookmarking; `sitemap.ts` will need `revalidate` or `force-dynamic` once BOMI updates products/vacancies live.
    - **Recommended correction:** Generate `192×192` and `512×512` icons from the approved logo; mark `sitemap.ts` with `revalidate` when live BOMI data is connected.
    - **Dependency:** Icon sizing is independent; dynamic sitemap depends on BOMI.

### P3 — Future BOMI-Dependent Work (Do Not Build Independently)

12. **Authoritative BOMI catalogue, pricing, inventory & quote integration**
    - **Evidence:** `docs/FUTURE-BOMI-INTEGRATION.md`, `src/services/contracts.ts`, `src/types/index.ts`.
    - **Why it matters:** Preventing stale prices, overselling out-of-stock items, or trusting client totals requires BOMI as the single source of truth.
    - **Recommended correction:** Extend `contracts.ts` with quote, idempotency, variant SKU, and stock-reconciliation DTOs once BOMI's API contract is agreed, and build `src/services/bomi/*` behind Next.js server boundaries.
    - **Dependency:** Depends on BOMI.

13. **Live order submission, payment gateway, secure order lookup, and notifications**
    - **Evidence:** `Order.status` is `"demonstration"` (`src/types/index.ts:150`); `OrderService.getOrder` uses unauthenticated `reference` lookup (`orders.ts:96-99`).
    - **Why it matters:** Real orders require payment settlement (e.g., Moniepoint), webhook reconciliation, idempotency, token/authenticated lookup, and BOMI kitchen/dispatch workflows.
    - **Recommended correction:** Implement with BOMI and payment provider during Phase B/D integration.
    - **Dependency:** Depends on BOMI + payment provider choice.

14. **Live enquiry & recruitment delivery with anti-abuse protection**
    - **Evidence:** `demoEnquiryService`, `demoCareersService` write to `localStorage` only.
    - **Why it matters:** Customer enquiries and candidate CVs/applications require authenticated BOMI routing, spam/rate limiting, and access-controlled storage.
    - **Recommended correction:** Connect server handlers to BOMI enquiry/HR endpoints with Turnstile/rate limiting and privacy retention policies.
    - **Dependency:** Depends on BOMI.

---

## 11. Suggested Implementation Sequence

1. **Stage 1 — Immediate Deployment & Hygiene (Zero Business Blockers):**
   - Set Vercel Preview `NEXT_PUBLIC_SITE_INDEXABLE=false` (and enforce in `src/lib/site.ts` via `VERCEL_ENV`).
   - Clean `qa-evidence-2026-12-01-controlled/` and `.env.example` handling in `.gitignore`/Git history.
   - Add ESLint + `npm run lint`, and configure a tested `Content-Security-Policy` in `next.config.ts`.
2. **Stage 2 — Standalone Frontend Polish (Before Content Freeze):**
   - Make `/contact` and `/enquiries` statically prerenderable (`useSearchParams` in client `<Suspense>`).
   - Remove below-the-fold `priorityCount={2}` on `/` to bring mobile LCP under `2.5 s`, and add `192×192`/`512×512` PNG manifest icons.
   - Split client vs. server service boundaries cleanly in `src/services/` while keeping demo adapters active.
   - Conduct manual WCAG 2.2 AA, screen-reader, and physical-device testing.
3. **Stage 3 — Content & Legal Cutover (Requires Owner Decisions):**
   - Replace sample products, prices, descriptions, allergens, hours, story (`/about`), photography, map pin, and social links; publish `/privacy`, `/terms`, `/refunds`, `/allergens`; update `structured-data.ts` (`openingHoursSpecification`, remove demo `disambiguatingDescription`).
4. **Stage 4 — BOMI Contract & Live Integration (Requires BOMI Team):**
   - Agree BOMI API contract (`docs/FUTURE-BOMI-INTEGRATION.md`), add `src/services/bomi/*` adapters behind Next.js server endpoints, integrate payment webhooks, enable rate-limited live enquiries/careers, switch `sitemap.ts` to `revalidate`/dynamic, and run contract, load, and security tests before removing demonstration disclaimers.

---

## 12. Outstanding Business-Owner Decisions

1. **Approved brand story & social presence:** Confirm final copy for `/about` and official social media URLs.
2. **Confirmed catalogue, prices, portions & allergens:** Approve final menu, bread, cake, and pastry items, kobo prices, options, and allergen/dietary disclosures.
3. **Approved photography:** Provide real photos of D Sams' premises, kitchen, food, bread, and cakes with cleared commercial rights.
4. **Operations & location details:** Confirm actual opening hours, exact map coordinates/Google Maps link, delivery zones, fees, minimum orders, and collection lead times.
5. **Careers approval:** Approve all 8 role descriptions, employment terms, salary disclosure policy, and candidate privacy notice.
6. **Legal & analytics policies:** Provide or approve Privacy Policy, Terms & Conditions, Cancellation/Refund Policy, Delivery Policy, and decide whether analytics + cookie consent are wanted.
7. **Payment & operational ownership:** Select payment provider (e.g., Moniepoint), define who handles incoming orders/enquiries/applications, and align timeline with the BOMI engineering team.

---

## 13. Explicit Statement: What Must NOT Be Built Independently (BOMI Scope)

To prevent duplicated systems and throwaway engineering, the standalone D Sams website repository **must not** implement:

- **A separate product/menu/pricing database or CMS/admin CRUD panel** (BOMI will be the source of truth for published products, categories, prices, and availability).
- **An independent inventory, stock-decrement, or kitchen capacity engine** (BOMI will own inventory and preparation slots).
- **An independent order-management system, kitchen display, or delivery/dispatch backend** (BOMI will own order lifecycle states from acceptance through fulfilment).
- **Direct payment ledger, financial reconciliation, or invoicing/refund management** (owned by BOMI + the chosen payment provider).
- **A separate staff authentication/RBAC portal or customer/HR CRM** (owned by BOMI).

The website's responsibility remains strictly **customer-facing presentation, discovery, accessible UX, client validation, SEO, and a clean server-mediated API consumer layer** speaking to BOMI once the contract is ready.
