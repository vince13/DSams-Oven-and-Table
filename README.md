# D Sams Oven & Table

A standalone, premium customer-facing **frontend demonstration** for a bakery, restaurant and celebration kitchen. Next.js App Router, React, TypeScript, Tailwind CSS and Lucide icons. No BOMI code or active backend is needed. No authentication, payment gateway, database, real order submission or recruitment transmission is implemented.

## Run locally

Use Node.js **22.18+** (Node 24 LTS recommended) and npm. The unit tests use Node's built-in TypeScript stripping.

```sh
npm ci
npm run dev
```

Open **http://localhost:3000**. If that port is occupied, Next prints the alternate URL; or choose a port explicitly:

```sh
npm run dev -- --port 3001
```

No `.env` file, credentials or external service is required for the local demonstration — the production domain defaults to https://dsamsovenandtable.com (`.env.example` documents the optional overrides, including the server-only BOMI storefront variables). Dependencies need network access on first install. Images and the Fraunces/Manrope Latin fonts are bundled locally; running/building the installed application does not need a font or image CDN. Both dev/build scripts use webpack for reproducibility in constrained local environments.

Production preview:

```sh
npm run build
npm start
```

Stop a foreground local server with Ctrl+C. Test harnesses start their own bounded server and stop it automatically; they do not leave a demo server running.

### Public URL, canonical links and indexing

The owner-supplied production domain **https://dsamsovenandtable.com** is the built-in default. `www.dsamsovenandtable.com` permanently redirects to the apex domain, and `metadataBase`, canonical URLs, Open Graph/Twitter URLs, `robots.txt`, `sitemap.xml` and structured-data identifiers use it. No setup is required. `NEXT_PUBLIC_SITE_URL` (or server-only `SITE_URL`) can override the domain for previews, staging or a future move — see `.env.example`:

```sh
NEXT_PUBLIC_SITE_URL="https://preview.example.com" npm run build
```

Production builds are indexable; local development builds emit `noindex, nofollow`. `NEXT_PUBLIC_SITE_INDEXABLE=true|false` overrides that decision explicitly (useful for staging). Cart, checkout and confirmation routes always stay `noindex`. Contact email is **hello@dsamsovenandtable.com** (`src/data/business.ts`).

The site also generates `/robots.txt`, `/sitemap.xml` and `/manifest.webmanifest`, and adds schema.org `Restaurant`/`Bakery`, `WebSite`, `Product` and `BreadcrumbList` JSON-LD. Review structured data after the owner approves final names, address, prices and policies.

## What you can demonstrate

| Route | Experience |
| --- | --- |
| `/` | Homepage, restaurant/bakery/cakes, featured products, story and visitor information |
| `/restaurant` | Menu categories, breakfast/lunch/dinner, search and sorting |
| `/bakery` | Bakery landing page, baked-product catalogue and links to the dedicated shops |
| `/bread` | Dedicated bread catalogue and bundles |
| `/cakes` | Cakes, pastries, desserts and custom-order path |
| `/products` | All collections in one catalogue |
| `/products/[slug]` | Product options, quantity, price, availability and related items |
| `/cart` | One basket for every collection; quantities, removal and persistence |
| `/checkout` | Guest details, collection/delivery, validation and explicit final review |
| `/order-confirmation/[reference]` | Local demo summary, sample timing and local-order deletion |
| `/enquiries` | Custom cakes, bulk bread, catering, restaurant, events and general enquiries |
| `/about` | Clearly labelled proposed story, ready for owner approval |
| `/contact` | Confirmed phone, email and location, sample hours and a working local enquiry form |
| `/careers` | Published BOMI vacancies only, department search/filter, hiring process and application form. The eight existing role write-ups remain an internal draft pack until owner approval |
| `/careers/[slug]` | A published opening only. Unpublished, draft, closed and unknown slugs return “This vacancy is not open.” |
| `/careers/privacy` | Applicant privacy notice prepared for owner and legal review. Not an approved policy |

### Suggested five-minute walkthrough

1. Open the homepage and explore the restaurant.
2. Open Party Jollof Rice, choose protein and portion, then add it to the cart. Required option prices are included, not hidden behind an inaccurate starting price.
3. Add bread and a cake/pastry from their separate sections; everything joins the same basket.
4. Change quantities, remove an item, then reload to demonstrate persistence.
5. Go to checkout. Use **Demo Guest**, **00000000000**, **guest@example.test**. Never enter a real customer's details.
6. Try collection, then delivery. For a delivery sample use **1 Demo Street**, **Sample Area**, **Demo City**. The configured illustrative delivery fee is ₦2,500; collection is free.
7. Choose timing, acknowledge the demonstration, review all details and place the **demo** order.
8. Inspect/reload confirmation. No payment, email, SMS, kitchen instruction or delivery request was made. Delete saved demo orders afterwards.
9. Try a custom cake enquiry, with size/flavour/event information, and the contact form. Success is explicitly local-only.
10. Open **Careers** from the footer. The public page lists only BOMI-published openings. The eight existing role write-ups remain an internal draft pack until the owner approves them. Applications are submitted through the website and recorded in BOMI when recruitment intake is enabled.
11. Repeat on a phone or browser device mode. Mobile navigation supports keyboard opening, Escape, focus containment and closing.

## Data and architecture

```text
src/app/                     App Router pages, layout and local fonts
src/components/              Navigation, catalogues, products, cart, forms, careers, ordering
src/types/index.ts           Domain types, independent of sample records
src/types/careers.ts         Recruitment types and department definitions
src/data/products.ts         Illustrative catalogue, kobo prices, options, images
src/data/categories.ts       Shared taxonomy
src/data/business.ts         Business-supplied contact details, sample hours, fulfilment fees/timing
src/data/careers.ts          Internal draft pack of eight unapproved role write-ups
src/services/contracts.ts    Catalogue/menu/cart/order/enquiry/business/careers interfaces
src/services/index.ts        Adapter composition root
src/services/demo/           Local demonstration implementation and storage handling
src/lib/                     Formatting, variant-aware cart identity and normalisation
docs/                        Audit, assets and future integration planning
tests/                       Browser flows and screenshot/review helpers
```

Money is integer **kobo**, displayed as Nigerian naira. Product prices, recipes, availability, delivery fees, hours and preparation times are not approved business facts. Replace data centrally rather than editing page components. The header and footer use the business-supplied logo variants; the surrounding colour/type system remains a design proposal.

`docs/BOMI-INTEGRATION.md` documents connected operation, environment variables, status routes, and failure diagnosis. `docs/CATALOGUE-RESILIENCE.md` explains healthy, degraded, and unavailable catalogue states and checkout rules.

When the four server-only BOMI variables in `.env.example` are set, the website reads the published BOMI catalogue and places guest orders through the signed Storefront Commerce API. The browser talks only to this origin. Signing secrets must never be prefixed with `NEXT_PUBLIC_`. Without those variables, the site stays on the demonstration catalogue and local checkout. After the variables are set, BOMI is the only catalogue: demonstration products are not mixed in, and a BOMI failure does not restore the demonstration catalogue. Existing `/products/[slug]` URLs, saved carts and local photographs are preserved where they can be matched unambiguously. `/api/storefront/status` reports configuration and catalogue health without returning secrets. Payments remain off; connected checkout uses `paymentMethod: not_required`. Demo status, local reset and success messaging still require explicit production review before live launch.

`docs/QA-HANDOVER.md` records test commands, new coverage, and manual follow-ups. `docs/PROJECT-REVIEW.md` summarises architecture and design decisions. Font licensing is in `src/app/fonts/OFL.txt`.

Connected BOMI smoke tests (separate from demo QA):

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

## Privacy and reset

**Use fictitious information only** for unfinished local checkout and enquiry flows. Those records can remain in localStorage for this browser and origin. Careers applications are not stored in the browser; they are submitted to the recruitment channel and must not be entered with real candidate details during local testing. Cart storage failure leaves an in-memory basket with a warning.

Confirmation includes a button to delete saved demo orders without changing the basket. To delete **all** local D Sams demonstration data, use browser site-data settings, or run this in the browser developer console on the demo's origin:

```js
[
  "dsams-demo-cart-id",
  "dsams-demo-cart-items",
  "dsams-demo-cart-updated-at",
  "dsams-demo-orders",
  "dsams-demo-enquiries",
].forEach((key) => localStorage.removeItem(key));
location.reload();
```

No external analytics, map embed, social widget or form endpoint is installed. Phone and email links use the supplied contact details; social profiles and the exact map pin remain unconfirmed. Metadata is production-configurable and does not password-protect a deployment.

## Validation

```sh
npm test                   # Adapter, option pricing and enquiry validation tests
npm run test:checkout      # Pure checkout/input validation tests; no browser needed
npm run typecheck
npm run build
npm run test:e2e            # Production server + Chrome, 375/768/1440px
npm run test:visual         # Build contact sheets from captured screenshots
```

The E2E harness requires a completed production build and Google Chrome installed. It uses `http://127.0.0.1:3199`, refuses to reuse an unrelated server, stops its child processes in `finally`, and has a 15-minute suite deadline. A Playwright-installed Chromium can be used with `PLAYWRIGHT_CHANNEL=chromium`; install it separately with `npx playwright install chromium` if needed (network required). To select one test/project:

```sh
npm run test:e2e -- --project=mobile-375
npm run test:e2e -- tests/ordering.spec.ts
# Run projects separately on resource-constrained machines:
npm run test:e2e -- --project=desktop-1440 --workers=1
```

Reports/screenshots are written under ignored `playwright-report/` and `test-results/`. Open the HTML report with `npx playwright show-report` yourself if desired; it runs a local report server. Automated tests and screenshot review do not constitute a full WCAG audit. Screen-reader testing and business-owner acceptance remain required before production launch.

## Before a real launch

Approve actual branding, product/menu content, relevant final photographs, allergens/ingredients, prices, lead times, contact/address/map, hours, delivery zones/charges, privacy and cancellation terms. Approve all eight recruitment specifications, employment terms, application questions and the careers photography before live hiring. Connect this website only after the matching BOMI business has a published storefront, published catalogue, fulfilment coverage, privacy policy, recorded hostname and a server-side storefront credential. Payment integration remains a separate authorised step. This repository does not authorise unrelated BOMI changes.
