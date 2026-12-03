# D Sams Oven & Table — P0–P2 Implementation Report

**Date:** 3 December 2026  
**Scope:** Authorised P0, P1, and P2 frontend, security, architecture, and repository corrections on the local workspace (`main` + uncommitted working tree). No changes were committed, pushed, or deployed; no backend, database, payment provider, or BOMI connection was introduced.

---

## 1. Summary of Authorised Corrections Implemented

### P0 — Production Security

1. **Vercel Preview indexing guard (`src/lib/site.ts`)**
   - Added `resolveSiteEnvironment(env)` in `src/lib/site.ts`.
   - When `VERCEL_ENV === "preview"` (and `NEXT_PUBLIC_SITE_INDEXABLE` is not explicitly set), `siteIndexable` evaluates to `false` (producing `<meta name="robots" content="noindex, nofollow">` across pages and `Disallow: /` in `/robots.txt`), and `siteUrl` falls back to `VERCEL_URL` instead of emitting production canonicals on preview domains.
   - Production deployments (`VERCEL_ENV === "production"` / `NODE_ENV === "production"`) remain indexable at `https://dsamsovenandtable.com` unless explicitly overridden via `NEXT_PUBLIC_SITE_INDEXABLE=false`.
2. **Content Security Policy in `next.config.ts`**
   - Added an enforced `Content-Security-Policy` header alongside existing security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and production `Strict-Transport-Security`):
     - `default-src 'self'`
     - Production `script-src 'self' 'unsafe-inline'` (development includes `'unsafe-eval'` only when `NODE_ENV !== "production"`)
     - `style-src 'self' 'unsafe-inline'`
     - `img-src 'self' data: blob:`
     - `font-src 'self'`
     - `connect-src 'self'`
     - `media-src 'self'`
     - `object-src 'none'`
     - `base-uri 'self'`
     - `form-action 'self'`
     - `frame-ancestors 'self'`
   - Verified with Playwright `securitypolicyviolation` listeners across `/`, `/restaurant`, `/products/party-jollof-rice`, `/contact`, `/enquiries`, `/careers`, and `/privacy` (`0` violations).

### P1 — Architecture and Data Handling

3. **Client-side vs. server-side service boundary (`src/services/`)**
   - Extended `src/services/contracts.ts` with `ServiceErrorCode`, `ServiceError`, `ServerServiceContainer`, `CareersReadService`, `CareersApplicationService`, and `ClientServiceContainer`.
   - Created `src/services/server.ts` (`serverServices`: `catalogue`, `menu`, `businessInfo`, `careers` read operations) and updated all Server Components (`src/app/**`, `SiteFooter`, `CataloguePage`, `EnquirySection`) to import `serverServices`.
   - Created `src/services/client.ts` (`clientServices`: `cart`, `orders`, `enquiries`, `careers` submission/management) and updated all Client Components (`CartProvider`, `CheckoutPage`, `ConfirmationPage`, `EnquiryForm`, `JobApplicationForm`) to import `clientServices`.
   - Removed remaining direct `@/data/categories` imports from `src/components/product/product-grid.tsx` and `src/app/products/[slug]/page.tsx`, passing categories from `serverServices.catalogue.listCategories()`.
   - Enforced the boundary in `eslint.config.mjs` via `no-restricted-imports` disallowing direct `@/data/*` imports in `src/app/**`, `src/components/**`, and `src/lib/**`.
4. **7-day expiry and explicit clearing controls for local demonstration data**
   - Added `DEMO_RETENTION_DAYS = 7`, `demoExpiryIso()`, `isExpiredRecord()`, `removeLocalKey()`, and `clearLocalRecords()` in `src/services/demo/storage.ts`.
   - Updated `demoCartService` (`dsams-demo-cart-expires-at`), `demoOrderService`, `demoEnquiryService`, and `demoCareersService` to store `expiresAt` on newly saved records, purge expired records on read, and expose `getExpiryNotice()` so expiry is surfaced visibly via `role="status"` banners rather than silently deleting data.
   - Added explicit clearing controls with confirmation steps:
     - **Cart (`src/components/checkout/cart-page.tsx`):** `"Clear cart"` → `"Yes, clear cart"` / `"Keep items"`.
     - **Enquiries (`src/components/enquiries/enquiry-form.tsx`) & Careers (`src/components/careers/job-application-form.tsx`):** shared `src/components/ui/demo-storage-controls.tsx` showing saved browser count, 7-day retention note, expiry notices, and `"Delete saved demo enquiries"` / `"Delete saved demo applications"` with confirmation.
     - **Order Confirmation (`src/components/checkout/confirmation-page.tsx`):** added 7-day expiry disclosure and `expiryNotice` banner alongside existing `"Delete saved demo orders"`.
     - **Privacy Page (`src/components/layout/demo-data-reset-panel.tsx`):** live counts across cart, orders, enquiries, and applications with `"Clear all local demo data"`.
5. **Draft policy and allergen page structures (`/privacy`, `/terms`, `/refunds`, `/allergens`)**
   - Created `src/components/layout/policy-draft-page.tsx` and four draft routes (`src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/refunds/page.tsx`, `src/app/allergens/page.tsx`) with `loading.tsx`/`error.tsx` boundaries and footer links in `SiteFooter`.
   - All four pages are marked `noIndex: true`, clearly labelled as unapproved drafts awaiting owner sign-off, state only verified current demo facts, and explicitly list owner decisions required before publication (no invented legal terms or allergen claims).

### P2 — Frontend Improvements

6. **Client-side query prefill for `/contact` and `/enquiries`**
   - Created `src/components/enquiries/enquiry-prefill-client.tsx` (`EnquiryPrefillClient`, `EnquiryTypeNav`) using `useSearchParams()` inside `<Suspense>` boundaries in `src/components/enquiries/enquiry-section.tsx` and `src/app/enquiries/page.tsx`.
   - Removed `searchParams` props from `src/app/contact/page.tsx` and `src/app/enquiries/page.tsx`, allowing Next.js to statically prerender both routes (`○ (Static)`).
7. **Homepage image priority optimization**
   - Removed `priorityCount={2}` from the below-the-fold Bestsellers `ProductGrid` in `src/app/page.tsx` so only above-the-fold header `Logo` and `hero-bread.jpg` emit preload hints on `/`.
8. **ESLint configuration & `npm run lint`**
   - Installed `eslint` and `eslint-config-next@16.4.6` (`0` vulnerabilities across 374 audited packages).
   - Added `eslint.config.mjs` (Next.js `core-web-vitals` + `typescript` + `@/data/*` restriction) and `"lint": "eslint"` in `package.json`.
   - Resolved all existing lint errors/warnings (eliminated synchronous `setState` inside `useEffect` in `SiteHeader`, `EnquiryForm`, and `DemoDataResetPanel`; cleaned unused imports in `page.tsx`, `contracts.ts`, `catalogue.ts`; named export in `postcss.config.mjs`).
9. **Untrack `qa-evidence-2026-12-01-controlled/` safely**
   - Added `qa-evidence-2026-12-01-controlled/` to `.gitignore` and ran `git rm -r --cached qa-evidence-2026-12-01-controlled`.
   - Preserved all local files on disk (`qa-evidence-2026-12-01-controlled/` remains intact) with no commit and no Git history rewrite.

---

## 2. Files Changed

### Created
- `eslint.config.mjs`
- `src/services/server.ts`, `src/services/client.ts`
- `src/components/ui/demo-storage-controls.tsx`
- `src/components/enquiries/enquiry-prefill-client.tsx`
- `src/components/layout/policy-draft-page.tsx`, `src/components/layout/demo-data-reset-panel.tsx`
- `src/app/privacy/{page.tsx,loading.tsx,error.tsx}`
- `src/app/terms/{page.tsx,loading.tsx,error.tsx}`
- `src/app/refunds/{page.tsx,loading.tsx,error.tsx}`
- `src/app/allergens/{page.tsx,loading.tsx,error.tsx}`
- `docs/POST-DEPLOYMENT-TECHNICAL-AUDIT.md` (earlier audit step)
- `docs/P0-P2-IMPLEMENTATION-REPORT-2026-12-03.md` (this report)

### Modified
- `.gitignore` (added `qa-evidence-2026-12-01-controlled/`)
- `next.config.ts` (added `Content-Security-Policy`)
- `package.json`, `package-lock.json` (added `eslint`, `eslint-config-next@16.4.6`, `"lint": "eslint"`)
- `postcss.config.mjs` (named default export for ESLint compliance)
- `src/lib/site.ts` (`resolveSiteEnvironment` with `VERCEL_ENV === "preview"` guard)
- `src/types/index.ts`, `src/types/careers.ts` (added optional `expiresAt?: string`)
- `src/services/contracts.ts`, `src/services/index.ts`, `src/services/public.ts`
- `src/services/demo/storage.ts`, `cart.ts`, `orders.ts`, `enquiries.ts`, `careers.ts`, `catalogue.ts`, `adapters.test.cjs`
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/sitemap.ts`, `src/app/about/page.tsx`, `src/app/checkout/page.tsx`, `src/app/contact/page.tsx`, `src/app/enquiries/page.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/careers/page.tsx`, `src/app/careers/[slug]/page.tsx`
- `src/components/layout/site-header.tsx`, `src/components/layout/site-footer.tsx`
- `src/components/product/product-grid.tsx`
- `src/components/cart/cart-provider.tsx`
- `src/components/checkout/cart-page.tsx`, `checkout-page.tsx`, `confirmation-page.tsx`
- `src/components/enquiries/enquiry-section.tsx`, `enquiry-form.tsx`
- `src/components/careers/job-application-form.tsx`
- `tests/seo.spec.ts`

### Removed from Git Index Only (Preserved on Disk)
- `qa-evidence-2026-12-01-controlled/**` (878 files staged as `D` in Git index via `git rm -r --cached`; directory remains intact locally).

---

## 3. Before-and-After Measurements

| Metric / Aspect | Before | After | Scope / Context |
| --- | --- | --- | --- |
| `/contact` & `/enquiries` build mode | `ƒ (Dynamic)` on every request | `○ (Static)` edge-prerendered | `next build --webpack` output (`65/65` routes) |
| Homepage `<link rel="preload" as="image">` count | `4` (header Logo, hero, + 2 below-the-fold bestsellers) | `2` (header Logo + `hero-bread.jpg` only) | Local production preview (`375×812`) |
| Homepage mobile LCP / CLS (local preview) | *(Live Vercel cold mobile before edit: 3124 ms / CLS 0)* | **408 ms** LCP / **0** CLS (`12 ms` TTFB, `408 ms` FCP) | Measured locally on `http://127.0.0.1:3199` (`375×812`); live Vercel CDN LCP should be re-measured after future deployment |
| `/contact` & `/enquiries` mobile LCP / FCP | *(Live Vercel dynamic SSR: 708 ms / 544 ms FCP)* | `/contact`: **172 ms** LCP/FCP; `/enquiries`: **264 ms** LCP/FCP | Measured locally on `http://127.0.0.1:3199` (`375×812`) |
| `Content-Security-Policy` header | Absent | Present on all routes (`0` violations) | Verified in `tests/seo.spec.ts` & local preview |
| ESLint check | Not installed | `npm run lint` passes (`0` errors, `0` warnings) | Verified after final edit |
| Tracked QA evidence in Git index | 878 files (496 MB on disk) | Untracked & ignored (`0` tracked files once committed) | Local directory preserved |

---

## 4. Security & CSP Verification

- **`npm audit` (via install audit):** `0 vulnerabilities` across `374` packages.
- **CSP verification (`tests/seo.spec.ts`):** Verified `Content-Security-Policy` response header across `/`, `/restaurant`, `/products/party-jollof-rice`, `/contact`, `/enquiries`, `/careers`, and `/privacy` in mobile, tablet, and desktop Chrome with zero `securitypolicyviolation` events.
- **Preview indexing protection (`adapters.test.cjs`):** Unit-tested `resolveSiteEnvironment` with `NODE_ENV=production` + `VERCEL_ENV=preview` confirming `siteIndexable === false` and preview `VERCEL_URL` resolution.
- **Note on `'unsafe-inline'` in `script-src` / `style-src`:** Retained intentionally so Next.js App Router static/SSG hydration scripts and inline JSX background styles execute without breaking edge caching. Tightening to strict per-request nonces can be evaluated later if dynamic SSR/middleware becomes mandatory.

---

## 5. Tests and Exact Results

All checks below were executed after the final source edit:

| Check | Command | Exact Result |
| --- | --- | --- |
| Linting | `npm run lint` | **Passed** (`0` errors, `0` warnings) |
| TypeScript | `npm run typecheck` | **Passed** (`tsc --noEmit`, `0` errors) |
| Unit & adapter tests | `npm test` | **49 passed, 0 failed** |
| Checkout validation unit tests | `npm run test:checkout` | **7 passed, 0 failed** |
| Production build | `npm run build` | **Passed** (`65/65` pages compiled/generated; `/contact` and `/enquiries` are now `○ Static`) |
| Full Playwright E2E suite | `npm run test:e2e -- --workers=2` | **166 passed, 2 expected skips, 0 failed** (`9.6m`, across `mobile-375`, `tablet-768`, `desktop-1440`; includes CSP & draft policy `noindex` tests) |
| Local preview CWV & clear-controls verification | `node .../verify-preview.mjs` (`127.0.0.1:3199`) | **Passed** — `/` (`408 ms` LCP, `0` CLS), `/contact` (`172 ms`), `/enquiries` (`264 ms`), `/privacy` (`224 ms`); cart clear, enquiry clear, and `/privacy` clear-all all verified |

*(Note: `.env.local` is present locally and used by `next build` without modifying repo configuration.)*

---

## 6. Blocked by Owner Input & Pre-Launch Remaining Items

### Blocked by Owner Input
1. **Legal & food-safety content:** Approve entity name, privacy/NDPA disclosures, terms of use, cancellation/refund timelines, and verified product ingredient/allergen/cross-contamination matrices before removing `(draft)` labels and `noIndex: true` from `/privacy`, `/terms`, `/refunds`, and `/allergens`.
2. **Confirmed business facts:** Approved brand story (`/about`), final menu/products/prices, real photography with cleared rights, opening hours, exact map pin, delivery zones/fees, social media links, and approved careers role terms.

### Remaining Before Public Commercial Launch
1. **Review & commit/deploy:** Review these local changes, confirm `.env.example` tracking if desired (`.gitignore:11` still ignores `.env.example`), then approve committing and deploying to Vercel (and re-measure live Vercel CDN mobile LCP on `/` post-deploy).
2. **Vercel Preview environment variable check:** Confirm Vercel Preview environment does not set `NEXT_PUBLIC_SITE_INDEXABLE=true` or override production canonical URLs.
3. **BOMI backend integration (Phase B–D):** Replace `src/services/demo/*` behind server boundaries once the BOMI API contract and payment provider (e.g. Moniepoint) are agreed, add server rate-limiting/anti-bot checks (Turnstile) on public forms, and switch `sitemap.ts` to revalidated/dynamic fetching.
4. **Manual accessibility & device QA:** Complete manual WCAG 2.2 AA, screen-reader (VoiceOver/NVDA/TalkBack), and physical-device verification.
