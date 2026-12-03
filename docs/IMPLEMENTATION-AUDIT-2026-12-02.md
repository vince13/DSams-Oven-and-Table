# D Sams Oven & Table — Implementation Audit and BOMI Readiness Report

**Date:** 2 December 2026  
**Auditor:** Development agent responsible for the current frontend  
**Scope:** The standalone Next.js application in this directory only. BOMI was not inspected, modified, or connected.  
**Status of this document:** Assessment and planning only. No application code, deployment, data, or service was changed during this audit.

---

## Status legend

| Status | Meaning |
| --- | --- |
| **Complete (demo scope)** | Implemented and exercised in the demonstration. No production backend exists. |
| **Partial** | Implemented, but an important part of the real capability is absent. |
| **Demo-only** | The interaction works in the browser but is simulated, local, or hardcoded. |
| **Missing** | Not implemented. |
| **Not verified** | Cannot be confirmed from the available source, build, or runtime evidence. |

---

## Verification performed for this audit

| Check | Result |
| --- | --- |
| Source inspection | All routes, components, services, data, types, configuration and tests reviewed |
| `npm run typecheck` | Passed |
| `npm test` | 43 passed (adapters, option pricing, enquiry validation) |
| `npm run test:checkout` | 7 passed (pure checkout/input validation) |
| `npm run build` | Passed; 58 pages generated/compiled |
| Running production server | `http://localhost:3002` returned HTTP 200 for all primary routes checked |
| Full browser suite | Recorded earlier in this project: 156 tests, 154 passed, 2 expected skips across 375/768/1440px. Not rerun during this audit. |
| Visual review | Recorded earlier: desktop/mobile captures inspected, no horizontal overflow or console errors |
| BOMI source | **Not inspected.** No BOMI endpoint, schema, or capability is asserted. |

**Important limitation:** passing a build or browser test does not make this a production website. It proves that the demonstration renders and that its local interactions work.

---

# Part 1 — Executive summary

## 1.1 Current implementation status

The project is a **high-fidelity, standalone frontend demonstration**, not a partially functional commercial website. It has:

- 17 route patterns (homepage, five catalogue/collection views, product detail, cart, checkout, confirmation, enquiries, about, contact, careers hub, career detail, plus error/not-found states).
- 58 generated pages at build time, including 35 product pages and 8 role pages.
- A complete visual identity, responsive layouts, local fonts, local imagery, accessible navigation patterns, and reusable components.
- A working browser-only commerce flow: product discovery, options, pricing, cart, guest checkout, validation, local order creation, and local confirmation.
- Working browser-only enquiry and job-application flows.
- A service-interface layer that was deliberately designed to be replaceable.

It has **no** backend, database, API route, server action, authentication, payment provider, delivery integration, email/SMS delivery, admin interface, CMS, analytics, or external service.

## 1.2 What the website can actually do today

A visitor can:

1. Browse a sample restaurant menu, bread shop, cakes/pastries collection and an all-products catalogue.
2. Search, filter by category, filter by meal period, and sort.
3. Open a product, choose required/optional variations, see the calculated unit price, choose a quantity and add it to a cart.
4. Mix products from different collections in one cart.
5. Change quantities, remove items, and reload without losing the cart (same browser and origin).
6. Complete a guest checkout with fictitious details, choose collection or delivery, choose a preferred time, review the order and create a local demo order.
7. View the local confirmation, reload it, and delete saved demo orders.
8. Submit six types of local-only enquiry.
9. Read the proposed brand story and contact/location placeholders.
10. Browse eight roles, filter/search them, read full role pages, and submit a local-only application.

Every one of those interactions is real **within the browser**. None of them transmits data to D Sams or to any third party.

## 1.3 What it is not

It is not:

- A production storefront.
- A real ordering system.
- A payment system.
- A customer account system.
- A business administration system.
- A BOMI integration.
- A content-managed website.
- An AI page-generation system.

The visual polish is substantially ahead of the operational depth. That is appropriate for a demonstration, but it must not be mistaken for launch readiness.

## 1.4 Most important outstanding work

In priority order:

1. **Owner-approved content** — real menu, products, prices, photographs, address, hours, contact details, delivery rules, allergens, and legal terms.
2. **Server-authoritative commerce** — catalogue, pricing, availability, quote, order creation, stock, fulfilment, and payment.
3. **Secure order access and customer communication** — order lookup token/account, confirmation email/SMS, and operational order handling.
4. **Real enquiry and recruitment delivery** — server-side submission, spam protection, privacy, retention, and response workflow.
5. **Business administration and BOMI contract** — product/menu/pricing management, order operations, and a reviewed API boundary.
6. **Production hardening** — SEO/indexing, security headers, observability, backups, accessibility audit, performance validation, deployment/domain, and legal compliance.
7. **Governed content/AI layer** — a structured page/content model with preview, approval, publishing, version history and rollback.

---

# Part 2 — Implemented functionality

Statuses below describe the **demonstration scope**, not production readiness.

| Feature | Current implementation | Evidence | Status | Limitations |
| --- | --- | --- | --- | --- |
| App shell and layout | Root layout with local fonts, skip link, header, main landmark, footer, cart provider | `src/app/layout.tsx` | Complete (demo scope) | No server session, consent banner, or analytics |
| Desktop navigation | Sticky header, active states, custom-order and cart links | `src/components/layout/site-header.tsx` | Complete (demo scope) | Careers intentionally footer-only |
| Mobile navigation | Modal drawer, Escape close, focus trap, focus restore, body scroll lock, route-change close | `src/components/layout/site-header.tsx`; `tests/pages.spec.ts` | Complete (demo scope) | Not verified on real mobile devices |
| Footer | Shop/company/contact links, hours, phone/email links, demo disclaimer, Careers link with “Hiring” badge | `src/components/layout/site-footer.tsx` | Complete (demo scope) | Hours and some details are sample/placeholder |
| Homepage | Hero, collection cards, bestsellers, bread feature, restaurant feature, cake feature, bundle feature, process steps, story, visit/map placeholder | `src/app/page.tsx` | Complete (demo scope) | Copy and section order are hardcoded; map is a visual placeholder |
| Restaurant catalogue | Menu products, breakfast/lunch/dinner filters, search, category filter, sort | `src/app/restaurant/page.tsx`; `src/components/catalogue/catalogue-page.tsx`; `catalogue-browser.tsx` | Complete (demo scope) | Static sample menu; no service periods or live availability |
| Bakery landing | Baked-product catalogue plus links to bread and cake shops | `src/app/bakery/page.tsx`; `catalogue-page.tsx` | Complete (demo scope) | Static collection membership |
| Bread shop | Bread and bread-bundle catalogue | `src/app/bread/page.tsx`; `catalogue-page.tsx` | Complete (demo scope) | Static sample products |
| Cakes & pastries | Cakes, pastries, desserts, enquiry-only event cake | `src/app/cakes/page.tsx`; `catalogue-page.tsx` | Complete (demo scope) | No real custom-order workflow |
| All-products catalogue | Unified catalogue across kinds | `src/app/products/page.tsx`; `catalogue-page.tsx` | Complete (demo scope) | Client-side filtering only |
| Product detail | Breadcrumbs, gallery, availability, description, options, quantity, price, related products | `src/app/products/[slug]/page.tsx`; `product-purchase.tsx`; `product-gallery.tsx` | Complete (demo scope) | Static product data; no live stock or price authority |
| Product variations | Required/optional groups, option deltas, price range, selected-price calculation | `src/types/index.ts`; `src/lib/cart-helpers.ts`; `src/components/product/product-options.ts` | Complete (demo scope) | Price deltas are local data; no server quote |
| Enquiry-only products | Event cake cannot be ordered; routes to a prefilled enquiry | `src/data/products.ts`; `product-options.ts`; `product-purchase.tsx` | Complete (demo scope) | Enquiry is local-only |
| Search/filter/sort | Multi-term search, category counts, meal filter, four sort modes, reset, empty state | `src/components/catalogue/catalogue-browser.tsx` | Complete (demo scope) | In-memory only; no server search or pagination |
| Cart | Add, merge identical option lines, separate different options, quantity 1–99, remove, clear, subtotal | `src/components/cart/cart-provider.tsx`; `src/lib/cart-helpers.ts` | Complete (demo scope) | Browser state/localStorage only |
| Cart persistence | Validated localStorage snapshot, in-memory fallback on blocked storage, warning banner | `src/services/demo/cart.ts`; `cart-provider.tsx` | Complete (demo scope) | Unencrypted, no expiry, per-browser |
| Checkout | Guest details, collection/delivery, address when delivery, preferred time, notes, validation, review step, acknowledgement | `src/app/checkout/page.tsx`; `src/components/checkout/checkout-page.tsx`; `checkout-validation.ts` | Complete (demo scope) | No payment, no server validation, no real slot |
| Order creation | Revalidates and reprices items against central data, creates a `DS-DEMO-` reference, saves up to 20 local records | `src/services/demo/orders.ts`; `src/services/demo/validation.ts` | Demo-only | Status is only `demonstration`; nothing is transmitted |
| Order confirmation | Local lookup, summary, timing, privacy reset, delete saved demo orders | `src/app/order-confirmation/[reference]/page.tsx`; `src/components/checkout/confirmation-page.tsx` | Complete (demo scope) | Same-browser lookup only; reference alone is not a production access control |
| Enquiries | Six types, validation, product/options prefill, local save, `DS-ENQ-` reference, success state | `src/app/enquiries/page.tsx`; `src/components/enquiries/enquiry-form.tsx`; `src/services/demo/enquiries.ts` | Demo-only | Local storage only; no email, inbox, or response workflow |
| Contact page | Phone/email links, location, sample hours, map placeholder, embedded enquiry form | `src/app/contact/page.tsx` | Complete (demo scope) | Map not connected; hours sample |
| About page | Proposed brand story, clearly labelled as editable draft, collection links | `src/app/about/page.tsx` | Complete (demo scope) | Story is not verified history |
| Careers hub | Hero, values, eight-role explorer, search/filter, process, application form | `src/app/careers/page.tsx`; `src/components/careers/jobs-explorer.tsx`; `job-application-form.tsx` | Complete (demo scope) | Recruitment content and terms require approval |
| Career detail | Full responsibilities, requirements, nice-to-haves, reporting line, openings, preselected form | `src/app/careers/[slug]/page.tsx`; `src/data/careers.ts` | Complete (demo scope) | All roles are sample vacancies |
| Job application | Validated form, local save, `DS-JOB-` reference, explicit no-transmission notice | `src/components/careers/job-application-form.tsx`; `src/services/demo/careers.ts` | Demo-only | No CV upload, no server validation, no delivery |
| Business information | Central name, tagline, description, phone, email, location, sample hours, delivery options | `src/data/business.ts`; `src/services/demo/business-info.ts` | Partial | Hours, delivery fee/timing and some copy remain sample; homepage copy still says contact details are pending while contact/footer show them |
| Error states | Root error boundary, not-found page, route-level error boundaries for about/checkout/contact/enquiries | `src/app/error.tsx`; `src/app/not-found.tsx`; `src/app/*/error.tsx` | Partial | Not every route has a dedicated boundary |
| Loading states | Route loading UI for about/checkout/contact/enquiries/product detail; client loading states for cart/checkout/confirmation | `src/app/*/loading.tsx`; `src/components/checkout/ordering-ui.tsx` | Partial | Static catalogue/careers routes rely on build-time rendering |
| Responsive behaviour | Mobile-first layouts, breakpoints, mobile drawer, sticky summaries | Components throughout; `tests/usability.spec.ts` | Complete (demo scope) | Not verified on physical devices |
| Accessibility basics | Skip link, landmarks, labels, fieldsets, `aria-live`, `aria-current`, focus management, focus trap, reduced-motion CSS | `layout.tsx`; `site-header.tsx`; forms; `globals.css` | Partial | No formal WCAG audit or screen-reader testing |
| SEO metadata | Per-page titles/descriptions, title template, favicon | `src/app/*/page.tsx`; `layout.tsx` | Partial | Global `noindex`, `metadataBase` is `localhost:3000`, no sitemap/robots/manifest/canonical/OG/JSON-LD |
| Images and fonts | Local `next/image`, AVIF/WebP formats, local Fraunces/Manrope fonts | `next.config.ts`; `src/app/fonts`; `public/images` | Complete (demo scope) | Image rights and final photography unverified |
| Demo data layer | Central 35 products, 19 categories, 8 roles, business info | `src/data/*` | Complete (demo scope) | Illustrative, not owner-approved |
| Service abstraction | Typed contracts and a single demo composition root | `src/services/contracts.ts`; `src/services/index.ts` | Complete (demo scope) | No API adapter; client components import the demo services directly |
| Unit tests | Adapter, pricing, enquiry validation | `npm test` | Complete (demo scope) | No contract/integration/security/load tests |
| Browser tests | 156 tests across mobile/tablet/desktop, including ordering, enquiries, careers, keyboard and layout checks | `tests/*.spec.ts`; `tests/run-qa.mjs` | Complete (demo scope) | Tests the demo, not a production integration |

---

# Part 3 — Partially implemented and demo-only functionality

These features look functional in the UI but do not perform the real-world operation a visitor might assume.

| Feature | What appears to happen | What actually happens | Evidence |
| --- | --- | --- | --- |
| Checkout | An order is placed | A validated record is written to `localStorage` with status `demonstration`; no payment, kitchen, email, SMS, or delivery request | `checkout-page.tsx`; `services/demo/orders.ts` |
| Order confirmation | A confirmation reference is issued | The reference is local only; lookup works only in the same browser/origin | `confirmation-page.tsx`; `orders.ts` |
| Order history | Saved orders can be reopened | Up to 20 local records; deleting them removes only local demo data | `orders.ts`; `confirmation-page.tsx` |
| Delivery | A delivery option with a fee and estimate is offered | A flat sample fee (₦2,500) and sample timing from `business.ts`; no zones, capacity, driver, or booking | `src/data/business.ts` |
| Availability | Products show “Available”, “Limited”, “Made to order” | Static labels; no stock decrement, reservation, or live inventory | `src/data/products.ts`; `product-card.tsx` |
| Pricing | Prices and option totals are calculated | Client-side arithmetic over static data; no server quote or price authority | `src/lib/format.ts`; `cart-helpers.ts` |
| Cart | The basket survives reloads | localStorage only; blocked storage falls back to memory with a warning | `services/demo/cart.ts`; `cart-provider.tsx` |
| Enquiries | A reference is shown after submission | A local record is saved; no inbox, email, SMS, or business notification | `enquiry-form.tsx`; `services/demo/enquiries.ts` |
| Job applications | An application is “submitted” | A local record is saved; no recruitment system, email, or reviewer | `job-application-form.tsx`; `services/demo/careers.ts` |
| Contact details | Phone, email, location, hours are presented | Phone/email/location are supplied values; hours, delivery and some copy are explicitly sample/placeholder | `src/data/business.ts`; `contact/page.tsx` |
| Map | A map-like panel is shown | Decorative CSS grid with a “Map preview” label; no map provider or coordinates | `src/app/page.tsx`; `contact/page.tsx` |
| SEO | Pages have titles and descriptions | Global `noindex`; metadata base is localhost; no sitemap/robots/OG/structured data | `layout.tsx`; page metadata |
| Careers reference | A `DS-JOB-XXXXXX` reference is generated | Uses `Math.random()` (6 base-36 chars), not the crypto helper used by orders/enquiries; local only | `services/demo/careers.ts` |
| Careers validation | The form rejects invalid input | Validation is in the React component only; the adapter does not revalidate before writing | `job-application-form.tsx`; `careers.ts` |
| Business hours | Hours are displayed in the footer/contact/home | Explicitly labelled sample hours; not confirmed | `business.ts` |
| Homepage “find us” copy | Says final location/phone/hours will be added | Contact and footer already display a phone, email and location, creating a content inconsistency | `app/page.tsx` vs `business.ts` |
| Analytics/consent | None | No analytics or cookie consent; appropriate for the demo, but not a production measurement strategy | No analytics dependency |
| Error/loading coverage | Most routes render | Only some routes have dedicated loading/error boundaries; others fall back to the root boundary | `find src/app -name loading.tsx -o -name error.tsx` |

## 3.1 Important distinction

A cart that works in React state is **not** a persisted customer order.  
A localStorage order is **not** a received order.  
A green confirmation screen is **not** proof of payment, acceptance, preparation, or delivery.  
The current UI is careful to say this, and that honesty must be preserved until real systems exist.

---

# Part 4 — Not yet implemented

The original **frontend demonstration** scope is substantially complete. The items below are what is missing to turn it into a real customer-facing website and to fulfil the operational intent behind the original scope.

## 4.1 Production content and brand

- Owner-approved logo usage, colour/type system, and brand voice.
- Final restaurant menu, bakery catalogue, categories, descriptions, portions and prices.
- Final product photography with documented rights and credits.
- Allergens, ingredients, dietary suitability and cross-contamination statements.
- Confirmed address, map pin/directions, phone, email, social accounts and opening hours.
- Confirmed delivery areas, fees, minimum order, lead times, collection policy and cut-off times.
- Real story/founder/history content (or an explicit decision to keep it minimal).
- Legal pages: privacy, terms, refunds/cancellations, delivery policy, accessibility statement, cookie policy if analytics is added.

## 4.2 Commerce and operations

- Server-authoritative catalogue, pricing, availability and stock.
- Quote/reprice flow before order submission.
- Real order creation, idempotency and duplicate protection.
- Payment provider integration (for example Moniepoint, subject to business decision), hosted payment collection, webhooks, reconciliation and refunds.
- Secure order lookup (token or authenticated account), order history and status tracking.
- Order acceptance, preparation, ready, fulfilled and cancelled workflows.
- Kitchen/production instructions and capacity handling.
- Delivery-zone validation, slot capacity and driver/dispatch workflow.
- Email/SMS notifications and receipts.
- Customer accounts (optional for guest checkout, required for history/loyalty).
- Promotions, vouchers, minimums, taxes/service charges if applicable.

## 4.3 Enquiries and recruitment

- Server-side enquiry submission and a business inbox/routing rule.
- Spam, rate-limit and abuse protection.
- Consent versioning and retention/deletion policy.
- Real recruitment system, CV upload, candidate status and interviewer workflow.
- Approved role specifications, employment terms, salary disclosure policy and application questions.

## 4.4 Administration and content

- Admin authentication and role-based authorisation.
- Product/category CRUD, price and availability management.
- Order management and fulfilment controls.
- Homepage/page content editing.
- Media library and image management.
- Draft, preview, approval, publish, unpublish, version history and rollback.
- Audit log of administrative actions.

## 4.5 Technical and production

- API/server layer and environment configuration.
- Security headers, CSP, CSRF protection, rate limiting.
- Observability: structured logs, error tracking, uptime monitoring, alerting.
- Backups, recovery and incident procedures.
- CI/CD, staging, production deployment, domain and HTTPS.
- Production SEO: remove `noindex`, correct `metadataBase`, sitemap, robots, canonical URLs, Open Graph/Twitter images, JSON-LD for LocalBusiness/Restaurant/Product.
- Formal accessibility audit (WCAG 2.2 AA) and screen-reader testing.
- Performance budgets and Core Web Vitals validation.
- Load, security and penetration testing.
- Contract tests against the real BOMI API.
- Business-owner UAT and staff training.

---

# Part 5 — Production-readiness gap analysis

## 5.1 Technical gaps

| Area | Current state | Required before real orders |
| --- | --- | --- |
| Data authority | Static TS data in the browser bundle | Server/API-owned catalogue and prices |
| Pricing | Client arithmetic | Server quote; reject tampered or stale prices |
| Availability | Static labels | Live stock/reservation check at quote and submission |
| Orders | localStorage | Durable server records with status workflow |
| Order access | Local reference lookup | Token/account-based access; never reference enumeration |
| Payments | None | Provider-hosted payment, webhook verification, reconciliation |
| Delivery | Flat sample fee | Zone eligibility, fees, capacity, slots, dispatch |
| Notifications | None | Transactional email/SMS with retry and delivery status |
| Enquiries | localStorage | Server submission, routing, spam protection, retention |
| Recruitment | localStorage | Secure recruitment backend and candidate privacy |
| Admin | None | Authenticated BOMI/admin capability |
| Content | Hardcoded TSX/data | Managed content with approval/publish |
| API layer | None | Versioned API contract, error envelope, idempotency |
| Caching | Next static generation | Reviewed cache/revalidation and stale-data policy |
| Offline/degraded mode | Trivially offline (no backend) | Explicit read-only/disabled-ordering behaviour when BOMI is down |

## 5.2 Security gaps

| Risk | Current position | Required action |
| --- | --- | --- |
| Customer data in browser storage | Unencrypted localStorage, no expiry | Do not store real customer data in production; use server-side secure storage |
| Client-side validation only | Adapters revalidate orders/enquiries, but there is no server | Validate and authorise every submission server-side |
| No authentication | None | Admin/BOMI auth, guest order token, RBAC |
| No CSRF protection | No state-changing server endpoints yet | Add CSRF protection when server mutations are introduced |
| No rate limiting / bot protection | None | Rate-limit and protect public forms/order endpoints |
| No security headers/CSP | `next.config.ts` only configures image formats | Add reviewed CSP, HSTS, frame, referrer and permissions policies |
| Secrets | None present | Keep provider/BOMI secrets server-only; never in `NEXT_PUBLIC_*` |
| Order reference | 128-bit crypto reference for orders/enquiries; `Math.random` for careers | Use crypto references consistently; add access tokens for real orders |
| XSS | React escaping; no `dangerouslySetInnerHTML` found | Maintain; sanitise any future rich content/AI-generated HTML |
| Logging of personal data | No logging layer | Define redaction and retention before adding observability |
| Payment security | None | Use provider-hosted collection; verify webhooks server-side; never trust a client redirect |

## 5.3 Reliability and operations gaps

- No server uptime, error tracking, alerting, or on-call process.
- No backups because there is no server data; a future order store needs backup/restore and RPO/RTO targets.
- No load or capacity testing.
- No incident, refund, failed-payment, or order-dispute runbook.
- No staff workflow for receiving, accepting, preparing and fulfilling orders.
- No monitoring of enquiry/application delivery.
- No staging environment or release process.
- No data migration/rollback plan for BOMI cutover.

## 5.4 Performance, accessibility and SEO gaps

- No Lighthouse/Core Web Vitals evidence; performance is **not verified**.
- Images are local and optimised through `next/image`, which is a good foundation.
- No bundle-size analysis.
- No formal WCAG 2.2 AA audit, screen-reader testing, or contrast measurement.
- Global `noindex` and `metadataBase: http://localhost:3000` must change before launch.
- No sitemap, robots.txt, manifest, canonical URLs, Open Graph/Twitter metadata, or structured data.
- No analytics or consent strategy (optional, but must be decided).

## 5.5 Business and legal gaps

- Product/menu/pricing/availability content is not approved.
- Image rights and final photography are not confirmed.
- Allergen and dietary information is absent.
- Delivery terms, refunds, cancellations and privacy policy are absent.
- Recruitment terms and candidate privacy notice are absent.
- No confirmed operating hours, address/map pin, or social accounts.
- No decision on payment provider, settlement, refunds, or chargebacks.
- No decision on who operates orders and enquiries day to day.

## 5.6 Risks that prevent real customers from safely ordering

1. **No real order reaches the business.** A customer could believe an order exists when it does not.
2. **No payment.** There is no way to collect or reconcile money.
3. **No server-side price/stock authority.** A production order could be based on stale or tampered data.
4. **No secure order access.** A reference-only lookup would be unsafe at scale.
5. **No delivery/fulfilment integration.** The business could not reliably prepare or deliver.
6. **No legal/privacy terms.** Collecting real personal data would be unsafe and non-compliant.
7. **No admin controls.** Staff could not manage products, prices, availability or orders.
8. **No observability or support process.** Failures would be invisible and unresolved.

**Conclusion: not production-ready. Do not accept real orders on this build.**

---

# Part 6 — BOMI integration readiness

## 6.1 Existing architecture

```text
Next.js App Router pages (server components)
        |
        v
src/services/contracts.ts  (typed interfaces)
        |
        v
src/services/index.ts      (single composition root)
        |
        v
src/services/demo/*        (local data + localStorage)
        ^
        |
src/data/*                 (products, categories, business, careers)
```

- **Presentation:** `src/app`, `src/components`.
- **Domain types:** `src/types/index.ts`, `src/types/careers.ts`.
- **Pure helpers:** `src/lib/format.ts`, `src/lib/cart-helpers.ts`, `src/lib/utils.ts`.
- **Contracts:** `src/services/contracts.ts`.
- **Composition root:** `src/services/index.ts`.
- **Demo adapters:** `src/services/demo/*`.
- **Content:** `src/data/*`.

This is a genuine seam, not a claim of integration. The interfaces are small and the pages consume them, which is the right starting point. However, the seam is currently **client-visible**: client components import `services` directly, so a future API adapter must be split so server credentials and privileged calls never enter the browser bundle.

## 6.2 Which frontend components can remain unchanged

These are largely presentation-only and can survive a BOMI adapter:

- `src/components/ui/*` (buttons, quantity selector, section heading)
- `src/components/brand/logo.tsx`
- `src/components/layout/*` (subject to navigation/content changes)
- `src/components/product/product-card.tsx`, `product-grid.tsx`, `product-gallery.tsx`
- `src/components/catalogue/catalogue-browser.tsx` (if product shape stays compatible)
- Most of `src/components/checkout/ordering-ui.tsx`
- Most of `src/components/careers/jobs-explorer.tsx`
- Page shells and visual sections, provided data shapes remain stable

## 6.3 Which components must consume future APIs

- `src/components/cart/cart-provider.tsx` — if server carts/quotes are adopted.
- `src/components/checkout/checkout-page.tsx` — quote, availability, slots, order submission.
- `src/components/checkout/confirmation-page.tsx` — secure order lookup and real status.
- `src/components/enquiries/enquiry-form.tsx` — server submission.
- `src/components/careers/job-application-form.tsx` — server submission and CV handling.
- Server pages that call `services.catalogue`, `services.menu`, `services.businessInfo`, `services.careers` — these should call a server-side adapter.
- `src/components/product/product-purchase.tsx` — if live availability/price checks are required before add-to-cart.

## 6.4 Data structures that need standardisation

| Area | Current shape | Needed agreement |
| --- | --- | --- |
| IDs | Local string IDs/slugs | Stable BOMI IDs plus public slugs; never reuse slugs as database keys |
| Money | Integer kobo, `NGN` | Confirm currency/minor-unit conventions and tax inclusion |
| Option pricing | `priceDelta` relative to base | Confirm absolute vs delta semantics; adapt once at the boundary |
| Availability | `available / limited / sold-out / pre-order` | Map to real stock, publication and fulfilment states |
| Cart | Client snapshot with prices | Replace with line intent + server quote; never trust browser prices |
| Order | `status: "demonstration"` only | Full status model (submitted, accepted, payment-pending, preparing, ready, fulfilled, cancelled, refunded) |
| Enquiry | Local record + `DS-ENQ-` reference | Server record, status, routing, consent version, retention |
| Careers | Local record + `DS-JOB-` reference | Job ID, applicant, answers, consent, status, retention |
| Business info | Display strings + flat delivery options | Structured address/coordinates, contact URLs, hours, delivery zones/slots |
| Errors | Ad hoc `Error` messages | Shared error envelope: code, message, field errors, retryable, request ID |
| Pagination | None | Cursor/limit or page model for catalogue/search |
| Media | Local paths + alt text | Managed media IDs, URLs, alt text, rights, focal point |
| Revisions | None | Catalogue/content revision for cache and quote consistency |

## 6.5 Operations that should eventually be owned by BOMI

- Product and menu management.
- Pricing and availability governance.
- Order management and status transitions.
- Production/kitchen operations.
- Inventory and procurement.
- Workforce and operational controls.
- Finance, payment reconciliation and reporting.
- Audit history and management intelligence.
- Publication and content approval (for the AI/CMS phase).

## 6.6 Functions that should remain website-specific

- Brand presentation and storytelling.
- Customer-facing discovery and navigation.
- Cart and checkout UX.
- Customer communication copy and transactional templates.
- Public SEO and marketing pages.
- Accessibility and responsive behaviour.
- Public enquiry/application forms (as the customer-facing surface, even if BOMI stores the records).

## 6.7 Authentication and authorisation boundaries

| Boundary | Requirement |
| --- | --- |
| Public catalogue/content | Anonymous read; only published records |
| Guest checkout | Anonymous session/quote token; no account required |
| Order access | Per-order access token or authenticated ownership; reference alone is insufficient |
| Admin/BOMI operations | Strong authentication, RBAC, MFA where appropriate, audit logging |
| Service-to-service | Server-only credentials, scoped tokens, rotation, no browser exposure |
| Public forms | Rate limits, bot protection, consent, server-side validation |
| AI content actions | BOMI permissions, approval roles, publish authority, audit trail |

## 6.8 Operating if BOMI APIs are unavailable

The website should not simply fail open or invent data. Recommended behaviour:

- Serve the last approved published catalogue from a CDN/ISR cache with a visible “last updated” or stale indicator where appropriate.
- Allow browsing and cart building, but disable order submission when price/stock/quote cannot be confirmed.
- Preserve the cart and entered details on failure.
- Show a clear, non-deceptive message: “Ordering is temporarily unavailable; nothing has been charged.”
- Queue or retry only idempotent reads; never blindly retry order creation.
- Provide a status page and operational alerting.
- Do not show a green confirmation unless the server has accepted the order.

## 6.9 Migration and refactoring required

1. **Split server and client services.** Keep public read adapters server-side; expose only safe data to client components.
2. **Add an API adapter** behind the existing contracts (`src/services/bomi/*` or similar), with DTO mapping and error normalisation.
3. **Introduce a server quote/order flow.** Replace client-trusted totals with a quote ID and revision.
4. **Add idempotency keys** to order/enquiry/application submission.
5. **Add secure order access** (token/account) and real status.
6. **Add auth/RBAC** for admin and BOMI operations.
7. **Add observability** with redaction.
8. **Add contract tests** against agreed fixtures.
9. **Add feature flags** to run demo and production modes without silent submission of demo data.
10. **Plan data migration/cutover** for any existing demo records (likely discard, not migrate).

## 6.10 Integration risks

- Coupling UI to demo-specific shapes (flat products, deltas, local status).
- Client-side price/stock trust.
- Local-only order access being mistaken for secure lookup.
- No idempotency causing duplicate orders on retry.
- No observability making failures invisible.
- BOMI API capability assumptions that are not yet verified.
- Scope creep into BOMI itself; this repository must not modify BOMI without authorisation.

**BOMI readiness verdict: architecturally prepared, operationally unintegrated.** The contracts are a useful seam, but no BOMI endpoint, authentication, payment, stock, or order workflow exists.

---

# Part 7 — AI-powered frontend administration readiness

## 7.1 Current compatibility

| Requirement | Current state | Assessment |
| --- | --- | --- |
| Modular components | Strong reusable primitives and product/catalogue components | Good foundation |
| Content separated from presentation | Products/categories/business/careers are data; homepage/about/catalogue/careers copy is embedded in TSX | Partial |
| Structured product/menu data | Yes, typed `Product`, `ProductCategory`, `JobPosition`, `BusinessInfo` | Good foundation |
| Page templates / reusable sections | `CataloguePage` covers five collections; `ProductPage`, `CareersPage`; no generic section registry | Partial |
| AI-generated page configurations | No schema, renderer, or section registry | Missing |
| CMS/page-composition layer | None | Missing |
| Preview / approval / publish / rollback | None | Missing |
| Auth / permissions / audit | None | Missing |
| Content validation | TypeScript at build time only; no runtime schema for editorial content | Partial |

## 7.2 What is missing

To support a prompt such as “Create a new Christmas cake collection page with sizes, photographs, prices and an order button”, the system needs:

1. **A content/page schema** — typed sections, fields, ordering, SEO, media references, product references, and call-to-action configuration.
2. **A section registry** — a fixed catalogue of approved section types (hero, product grid, feature, story, FAQ, CTA, gallery, etc.) that a renderer can compose.
3. **A safe renderer** — renders only approved section types and fields; never arbitrary code or unsanitised HTML.
4. **A draft/preview environment** — preview URLs, draft tokens, and no public indexing.
5. **Validation** — schema validation, link checks, product/price existence, availability, legal/consent fields, accessibility checks, and image rights metadata.
6. **Approval workflow** — BOMI permissions, reviewer roles, separation of duties, and explicit approval.
7. **Publishing** — atomic publish, cache invalidation, and environment promotion.
8. **Version history and rollback** — immutable versions, diffs, who changed what, and one-click restore.
9. **Audit logging** — prompt, proposal, approver, publish event, and rollback event.
10. **Media management** — uploads, rights, alt text, focal points, and optimisation.
11. **Guardrails** — prompt-injection resistance, data-exfiltration prevention, no secret access, no arbitrary code execution, rate limits, and human review.
12. **Product/price integration** — AI-generated pages must reference live product IDs, not hardcode prices or invent availability.

## 7.3 What would have to change

- Move homepage/catalogue/about/careers copy out of TSX into a content model.
- Introduce a section-based page document and a renderer route.
- Add a content service and admin/preview routes (or keep the admin in BOMI).
- Add authentication/authorisation and approval state.
- Add a publish pipeline and version store.
- Add validation and audit.
- Add tests for schema, rendering, preview isolation, approval, publish, and rollback.

## 7.4 Readiness verdict

**Not ready, but a credible foundation.** The component library and typed data are useful. The missing pieces are the content model, composition layer, workflow, permissions, and auditability — not visual design.

**Critical governance rule:** AI must never be allowed to edit production code or publish directly. It should propose a constrained configuration, which a human with BOMI permission reviews and approves.

---

# Part 8 — Recommended development roadmap

Do not start all phases at once. Phase A should complete before any real customer is invited. Phase B can begin once content and commercial decisions are stable. Phase C should be a contract exercise, not an integration race. Phase D depends on BOMI readiness. Phase E depends on Phases C and D plus a mature content model.

## Phase A — Complete and stabilise the standalone website

**Goal:** Make the demonstration a trustworthy, owner-approved public brochure, without pretending it can take orders.

**Deliverables**

- Owner-approved brand, copy, menu, products, prices, photographs, address, hours, contact details and delivery policy.
- Legal pages: privacy, terms, refunds/cancellations, delivery, accessibility, allergens.
- Remove or resolve demo-only claims where the business has confirmed facts; keep clear “demo” labelling where it has not.
- Fix content inconsistencies (homepage “contact details pending” vs contact/footer).
- Production SEO: remove global `noindex`, correct `metadataBase`, add sitemap, robots, canonical, Open Graph/Twitter, JSON-LD.
- Security headers and a reviewed CSP.
- Accessibility audit and fixes (WCAG 2.2 AA target).
- Performance audit and image/font budgets.
- Route-level loading/error coverage where useful.
- Staging deployment, domain/HTTPS, CI, and a release checklist.
- Owner acceptance and sign-off.

**Dependencies:** business content decisions; image rights; legal review; hosting/domain ownership.

**Acceptance criteria**

- Every public page is accurate, approved, and free of unlabelled sample claims.
- No real order, payment, enquiry, or application is implied.
- `noindex` is removed only when the owner is ready for public indexing.
- Accessibility and performance checks have documented results.
- Staging is reachable and the owner has reviewed it.

**Do not include yet:** payments, real orders, BOMI integration, AI page generation.

## Phase B — Prepare production-grade ordering and customer experience

**Goal:** Make ordering genuinely reliable and safe.

**Deliverables**

- Server-authoritative catalogue, pricing, availability and stock.
- Quote/reprice flow with revision and expiry.
- Real order creation with idempotency and duplicate protection.
- Payment provider integration, hosted collection, webhook verification, reconciliation, refunds.
- Delivery-zone validation, fees, slots, capacity and fulfilment workflow.
- Secure order lookup (token/account), status tracking and notifications.
- Real enquiry and application delivery with spam protection and consent.
- Observability: logs, error tracking, uptime, alerts, and redacted personal data.
- Load, security and failure-mode testing.
- Staff runbooks for orders, refunds, failed payments and support.

**Dependencies:** Phase A content; payment provider decision; delivery policy; operational staff; legal/privacy review.

**Acceptance criteria**

- A real customer can pay, and the business receives a durable order.
- Prices/stock are server-authoritative; tampering is rejected.
- Failed payments/orders never show false success.
- Order lookup is secure and supportable.
- Notifications and reconciliation work.
- Incident and refund procedures are documented and tested.

**Do not include yet:** BOMI integration, AI publishing.

## Phase C — Establish the BOMI integration contract

**Goal:** Agree the boundary before writing integration code.

**Deliverables**

- Reviewed API capability matrix: catalogue, menu, business info, orders, enquiries, careers, content.
- Canonical DTOs and error envelope.
- Auth model (public read, guest checkout, order access, admin/BOMI service auth).
- Idempotency, revision, pagination and caching rules.
- Webhook/event contract for order/payment/status changes.
- Environment strategy (local, staging, production).
- Contract tests and fixtures.
- Updated `docs/FUTURE-BOMI-INTEGRATION.md` with the agreed contract (not invented endpoints).

**Dependencies:** BOMI team availability; Phase B domain decisions; security review.

**Acceptance criteria**

- Both sides agree on request/response shapes, errors, auth and idempotency.
- No endpoint is invented; every capability is confirmed.
- Contract tests pass against approved fixtures.
- A rollback/feature-flag plan exists.

**Do not include yet:** production traffic, AI publishing.

## Phase D — Integrate website and BOMI operations

**Goal:** Make BOMI the operational source of truth while the website remains the storefront.

**Deliverables**

- BOMI-backed catalogue, pricing, availability and business info.
- BOMI order intake, status transitions, kitchen/production, inventory and finance reconciliation.
- BOMI enquiry/recruitment routing.
- Admin authentication/RBAC and audit history.
- Cache/revalidation and degraded-mode behaviour.
- Monitoring, alerting, backups and recovery.
- Data cutover and staff training.

**Dependencies:** Phase C contract; BOMI readiness; operational sign-off; security review.

**Acceptance criteria**

- Published BOMI changes appear correctly on the website.
- Orders flow into BOMI and status is visible to customers.
- Stock/price changes are reflected and enforced.
- Outages degrade safely without false success.
- Audit history and access controls are verified.

**Do not include yet:** unconstrained AI publishing.

## Phase E — Introduce governed AI-powered frontend creation and publishing

**Goal:** Let authorised administrators propose and publish approved page configurations through BOMI, with full governance.

**Deliverables**

- Content/page schema and section registry.
- Safe renderer and preview environment.
- AI proposal flow (prompt → structured proposal).
- Validation (schema, products, prices, links, legal, accessibility, media rights).
- Approval workflow with BOMI permissions.
- Publish, version history, diff, rollback and audit log.
- Prompt-injection and data-exfiltration guardrails.
- Human review requirements and publishing policy.

**Dependencies:** Phase D; mature content model; security/governance review; owner-approved publishing roles.

**Acceptance criteria**

- AI can propose a page but cannot publish without authorised approval.
- Only approved section types and fields can be rendered.
- Preview is isolated and not indexed.
- Every publish/rollback is versioned and auditable.
- No arbitrary code execution or secret access is possible.
- Owner and BOMI security accept the governance model.

**Do not include yet:** autonomous production edits, unrestricted HTML/JS, or AI access to customer data.

---

# Part 9 — Decisions required from the business owner

Only decisions that genuinely need business input are listed. Technical implementation choices are intentionally excluded.

| # | Decision | Why it is needed |
| --- | --- | --- |
| 1 | Approve final logo, colours, typography and brand voice | The current identity is a design proposal |
| 2 | Approve the final menu, products, categories, descriptions, portions and prices | Current catalogue is illustrative |
| 3 | Approve final product photography and confirm rights/credits | Current images are placeholders/concept assets |
| 4 | Provide allergen, ingredient and dietary information | Required for safe food ordering |
| 5 | Confirm address, map pin, phone, email, social accounts and opening hours | Current hours and some copy are sample |
| 6 | Define delivery areas, fees, minimum order, lead times, cut-off times and collection policy | Current delivery is a flat sample option |
| 7 | Choose the payment provider and approve settlement, refund and chargeback policy | No payment exists |
| 8 | Define who receives and manages orders, and the expected response times | No operational workflow exists |
| 9 | Define who receives enquiries and applications, and the response/retention policy | Current forms are local-only |
| 10 | Approve all eight role specifications, employment terms, salary disclosure and application questions | Current roles are demonstration content |
| 11 | Approve privacy, terms, refunds/cancellations, delivery and accessibility policies | Required before collecting real data |
| 12 | Decide whether to use analytics/cookies, and approve consent wording | No analytics currently exists |
| 13 | Decide publishing roles and approval authority for future BOMI/CMS/AI content | Required for Phase E governance |
| 14 | Confirm domain, hosting and operational ownership | No production deployment is configured |
| 15 | Decide launch timing and whether the site remains `noindex` until launch | Current metadata is demo-only |
| 16 | Decide whether guest checkout remains sufficient or accounts are required | Affects order access and history |

---

# Part 10 — Final handover

## 10.1 What is working today

- All primary pages render and are responsive.
- Product discovery, search, filtering and sorting work.
- Product options and pricing calculate correctly.
- The cart works across collections, persists locally, and handles storage failure.
- Guest checkout validates, reviews and creates a local demo order.
- Local confirmation, reload and deletion work.
- Six enquiry types work locally.
- Eight careers roles, filtering, detail pages and local applications work.
- Keyboard navigation, focus management, skip link, reduced motion and basic ARIA are present.
- Typecheck, 43 unit tests, 7 checkout tests and the production build pass.
- The full browser suite was recorded as 154 passed with 2 expected skips across three viewports.

## 10.2 What remains to be built

- Owner-approved content and legal pages.
- Server-authoritative catalogue, pricing, stock, quote and orders.
- Payment, delivery, notifications and secure order access.
- Real enquiry and recruitment delivery.
- Admin/BOMI operations and authentication.
- Production SEO, security, observability, backups and deployment.
- Accessibility and performance validation.
- Content model, preview/approval/publish/rollback, and governed AI assistance.

## 10.3 Production-readiness assessment

**Not production-ready.** The build deploys and the demo is coherent, but it cannot safely accept real customers, payments, orders, enquiries, or applications. The blocking gaps are operational and security-related, not visual.

## 10.4 BOMI integration-readiness assessment

**Prepared at the seam, not integrated.** The typed service contracts and composition root are a sound starting point. Integration requires a server/client split, an API adapter, server-authoritative commerce, auth/RBAC, idempotency, error normalisation, observability, and a reviewed BOMI contract. No BOMI endpoint is asserted or invented here.

## 10.5 AI frontend administration readiness

**Not ready.** Components are modular and some data is structured, but page copy/composition is hardcoded, and there is no content schema, section registry, preview, approval, publishing, versioning, rollback, or audit layer. Phase E should not begin until Phases C and D are mature.

## 10.6 Exact files and components affected by each phase

### Phase A
- `src/data/business.ts`, `src/data/products.ts`, `src/data/categories.ts`, `src/data/careers.ts`
- `src/app/page.tsx`, `src/app/about/page.tsx`, `src/app/contact/page.tsx`
- `src/components/catalogue/catalogue-page.tsx`
- `src/components/layout/site-header.tsx`, `src/components/layout/site-footer.tsx`
- `src/app/layout.tsx`
- `next.config.ts`
- `public/images/*`, `public/favicon.ico`
- New: `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/allergens/page.tsx` (or equivalent)
- New: `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`
- `docs/ASSETS.md`
- `tests/pages.spec.ts`, `tests/usability.spec.ts`

### Phase B
- `src/services/contracts.ts`
- `src/services/index.ts`
- New: `src/services/api/*` or `src/services/bomi/*`
- `src/services/demo/*` (retained for demo mode)
- `src/components/cart/cart-provider.tsx`
- `src/components/checkout/checkout-page.tsx`, `cart-page.tsx`, `confirmation-page.tsx`, `ordering-ui.tsx`
- `src/app/checkout/page.tsx`, `src/app/cart/page.tsx`, `src/app/order-confirmation/[reference]/page.tsx`
- New: `src/app/api/*` or server actions for quote/order/payment/webhooks
- `src/types/index.ts`
- `src/lib/format.ts`, `src/lib/cart-helpers.ts`
- New: environment configuration and payment provider adapter
- New: contract/integration/security/load tests

### Phase C
- `docs/FUTURE-BOMI-INTEGRATION.md`
- `src/services/contracts.ts`
- New: `src/services/bomi/client.ts`, `dto.ts`, `errors.ts`
- `src/types/index.ts`
- New: contract fixtures and tests under `tests/contracts/*`
- New: OpenAPI/JSON schema or equivalent agreed specification
- Auth/token configuration (server-only)

### Phase D
- `src/services/bomi/catalogue.ts`, `orders.ts`, `enquiries.ts`, `careers.ts`, `business-info.ts`
- `src/services/index.ts`
- Server pages calling `services.*` (catalogue, product, careers, contact, footer)
- `src/components/catalogue/*`, `src/components/product/*`, `src/components/checkout/*`, `src/components/enquiries/*`, `src/components/careers/*`
- New: BOMI webhooks/event handlers
- New: admin/BOMI integration configuration (outside this repo where appropriate)
- Observability and deployment configuration

### Phase E
- New: `src/content/schema.ts`, `src/content/pages/*` or a content store
- New: `src/components/sections/*` (section registry)
- New: a section-based renderer route (for example `src/app/[...slug]/page.tsx`)
- New: `src/app/preview/*`
- New: `src/services/content.ts`
- New: approval/publish/rollback API and audit integration
- New: `docs/AI-FRONTEND-GOVERNANCE.md`
- New: schema, renderer, preview, approval, publish and rollback tests

## 10.7 Evidence and caveats

- Source, types, services, data, routes, configuration and tests were inspected directly.
- This audit re-ran `npm run typecheck`, `npm test`, `npm run test:checkout` and `npm run build`; all passed.
- The full browser suite result is taken from the project's recorded QA run, not rerun during this audit.
- The running demo at `http://localhost:3002` returned 200 for the primary routes checked.
- BOMI was not inspected. BOMI capabilities are described as **target responsibilities**, not verified features.
- No application code, deployment, data, or service was changed. This report is a new documentation file.

## 10.8 Final recommendation

Do not begin Phase B, C, D, or E until the owner has reviewed this report and approved Phase A scope and content. The correct next step is a **content and launch-readiness workshop** with the business owner, followed by Phase A implementation. Real ordering and BOMI integration should wait for the commercial, operational, legal and security decisions listed in Part 9.
