# Future BOMI integration boundary

**Status: planning contract only — no integration is operational.**

This independent Next.js application does not import BOMI code, use its database, modify its architecture, or require its backend. Nothing here authorises changes to BOMI, its implementation packages, migrations, roadmap, IMPL-012 or IMPL-013. Review the contract with the BOMI team when actual APIs are available. Paths below are proposed capabilities, **not claims that endpoints exist**.

## Current layers

- Presentation: `src/app`, `src/components`. Server catalogue pages load through services; interactive components use typed props, React state and the cart context.
- Domain: `src/types/index.ts` and `src/types/careers.ts`; money is integer **kobo**, currency `NGN`. Product, category, variation, customer, address, cart, order, enquiry and recruitment types are independent of demo records.
- Pure helpers: `src/lib`, including variant identity and cart normalisation. No business-management logic.
- Interfaces: `src/services/contracts.ts`.
- Composition root: `src/services/index.ts`; currently binds every service to `src/services/demo`.
- Replaceable content: `src/data/products.ts`, `categories.ts`, `business.ts`, `careers.ts`. Contact details, opening hours, availability, delivery charges, menu prices and job specifications are unapproved illustrations.

A future adapter should map actual API DTOs to these domain types. Do not make components consume BOMI-specific database or transport types. Local reset methods are demonstration-only capabilities, not real cancellation operations.

## Service capability matrix

| Current interface/operation | Current behaviour | Proposed future capability | Auth/dependencies |
| --- | --- | --- | --- |
| Catalogue `listProducts(filters)` | Cloned local catalogue, kind/category/featured/bestseller filters | Published product query, pagination and server search | Public read; publication and catalogue ownership must be agreed |
| Catalogue `getProductBySlug(slug)` | Local lookup, undefined if absent | Published detail, variants, prices, images, current availability | Public read; inventory integration |
| Catalogue `listCategories()` | Central local categories | Published taxonomy with stable IDs and ordering | Public read |
| Catalogue `getRelatedProducts(id, limit)` | Same category/kind | Related published products | Public read |
| Menu `listMenuItems({categoryId})` | Local restaurant and drink filter | Menu query, service periods and sold-out state | Public read; kitchen/inventory integration |
| Cart `loadCart()` | Validated browser data, full `Cart` | Anonymous cart retrieval or client-only basket | Opaque anonymous session if server carts adopted |
| Cart `persistCart(cart)` | Local storage; visible in-memory fallback on failure | Cart replacement/line updates and authoritative quote | Guest session; revision/conflict model |
| Cart `getPersistenceWarning()` | Reports blocked browser persistence | Adapter-specific recoverable availability warning | No authentication required |
| Orders `createOrder(input)` | Validates and reprices local items, saves a demo record | Validate/quote/submit guest order with idempotency | Real order management, inventory, fulfilment, rate limiting |
| Orders `getOrder(reference)` | Same-origin/browser local lookup | Secure order lookup | Guest access token or authenticated ownership; reference alone is insufficient |
| Orders `clearDemonstrationOrders()` | Deletes only local demo order records | No direct production equivalent | Must never be mapped to order cancellation |
| Enquiries `submitEnquiry(input)` | Validates and stores local record; returns reference | Submit business enquiry | Public form with spam/rate/abuse protection; consent/retention policy |
| Careers `listOpenRoles()` | Eight local role specifications | Published vacancies with department, location, employment type and opening count | Public read; approved role content |
| Careers `getRole(slug)` | Local role lookup, undefined if absent | Published role detail | Public read; publication state |
| Careers `submitApplication(input)` | Validates and stores a local record; returns a demo reference | Submit job application to an approved recruitment system | Recruitment backend, spam/rate protection, private candidate data handling, consent/retention policy |
| Business info `getBusinessInfo()` | Contact placeholders, sample hours/delivery fees | Published approved business info and fulfilment config | Public read |

## Expected request/response shapes

Canonical TypeScript definitions live in `src/types/index.ts`; these examples communicate semantics, not a final wire specification.

### Catalogue

Proposed query: `{ kind?, categoryId?, featured?, bestseller?, search?, cursor?, limit? }`.

```ts
type CatalogueResponse = {
  items: Product[];
  nextCursor?: string;
  revision: string;
};
// Product essentials:
// id, slug, name, shortDescription, description, categoryId, kind,
// price (integer kobo), currency: "NGN", image: {src, alt}, gallery?,
// availability, variations?, tags, mealPeriods?, enquiryOnly?
// Each variation has stable id, required flag and option ids/price deltas.
```

`price` is the base before selected option deltas. Displayed starting price includes the lowest required option prices. Clarify whether future APIs supply absolute option prices or deltas; adapt once at the boundary. Availability labels are currently samples, never reservations. No verified allergen or dietary safety claims are made in the demo.

### Guest cart and authoritative quote

The browser currently stores a display snapshot (`CartItem`) for responsive UI. A real request should send identifiers and intent, **not trust browser-supplied prices**:

```ts
type QuoteRequest = {
  lines: Array<{
    productId: string;
    quantity: number;
    selections: Array<{ variationId: string; optionId: string }>;
  }>;
  fulfilment: "collection" | "delivery";
  address?: Address;
  requestedSlotId?: string;
};
type QuoteResponse = {
  quoteId: string;
  revision: string;
  expiresAt: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  currency: "NGN";
  availableSlots: Array<{id: string; label: string}>;
};
```

The demo adapter already reconstructs cart/order lines from the local catalogue and selected option IDs; this is a UI demonstration safeguard, **not a substitute for server-side validation**. Production must recheck availability, prices, minimums, taxes, delivery eligibility, kitchen capacity and preparation lead times. Never infer guaranteed stock from a cached catalogue. Offer a clear review of changed prices or unavailable lines before submission.

### Order submission

Current `CreateOrderInput`: `{customer, fulfilment, address?, preferredTime, notes?, items}`. `customer` has `name`, `phone`, `email`; delivery `Address` includes `line1`, `area`, `city`, optional additional lines/state/landmark.

Proposed production request: `{ quoteId, quoteRevision, customer, address?, slotId?, notes?, consentVersion }` with an idempotency key. Production response: `{ id, reference, status, items, customer, fulfilment, subtotal, deliveryCharge, total, currency, estimatedTime, createdAt, guestAccessToken? }`. Tokens must not be exposed in shareable URLs or logs without a reviewed design.

Current `Order.status` is deliberately **only `demonstration`**. Production statuses require a separately reviewed domain extension and distinct UI. Do not simply reuse a green demo confirmation to imply payment or business acceptance. Distinguish submitted, accepted, payment-pending, preparing, ready, fulfilled and cancelled according to the actual backend workflow. Retry with the same idempotency key; do not blindly create a second order after a timeout.

### Enquiries

Current input: `{type, customer, eventDate?, occasion?, servings?, budget?, message}`. `type` is `custom-cake | bulk-bread | catering | restaurant | events | general`. Product choice and cake size/flavour can be carried in the message today; a future API may support structured `productId` and variation selections after review. Response: `{reference}`; future response may add `id`, `status: "received"`, `receivedAt` and response expectations **only when true**. File/image uploads are not implemented; any future attachments need separate security and privacy design.

### Careers

Current public data: `{id, slug, title, department, employmentType, workPattern, location, summary, aboutRole, responsibilities, requirements, niceToHave, reportsTo, openings}`. Departments are `Bakery | Kitchen | Front of House | Operations`.

Current application input: `{roleSlug, roleTitle, fullName, email, phone, location, experience, availability, currentRole?, portfolioUrl?, message, declaration}`. Proposed production request: `{jobId, applicant, answers, consentVersion}` with an idempotency key. Proposed response: `{id, reference, status: "received", receivedAt}` **only when a real system has accepted it**.

Job applications contain personal data and must not be stored in public browser storage in production. Any future adapter needs authenticated/authorised internal access, secure transmission, retention and deletion rules, abuse protection and a candidate privacy notice. File/CV upload, interview scheduling and candidate status tracking are not implemented and require separate design. A local demo reference is not proof of receipt and must never be presented as one.

### Business information

`BusinessInfo` supplies name, tagline, description, contact display values, location, opening hours, social note and `deliveryOptions[]`. Delivery options have `id`, `name`, `description`, charge in kobo and illustrative estimated timing. Replace placeholders with owner-approved operational facts; extend the contract for real map coordinates, contact URLs and delivery-zone/slot APIs rather than inventing them in components.

## Errors and resilience

Agree one transport error shape such as `{code, message, fieldErrors?, retryable, requestId?}`. Expected codes include `VALIDATION_ERROR`, `PRODUCT_UNAVAILABLE`, `PRICE_CHANGED`, `DELIVERY_UNSUPPORTED`, `SLOT_UNAVAILABLE`, `QUOTE_EXPIRED`, `RATE_LIMITED`, `UNAUTHORIZED`, `CONFLICT`, `SERVICE_UNAVAILABLE`. Map to safe messages and field errors; preserve user input/cart on failure. Use timeouts, cancellation and bounded retries for idempotent reads. Do not log customer payloads.

## Authentication and payment

Guest browsing and guest checkout must remain possible. Real account pages, login, profile data, address books, order history, loyalty and account deletion require future authentication/authorisation. No account system exists here. Never use order reference enumeration as access control.

No payment provider, card form, payment token, webhook or settlement exists. Payment integration needs explicit approval and provider-hosted collection; no secret key belongs in browser code or `NEXT_PUBLIC_*`. Confirm payment only using trusted server/provider state. Do not let a client redirect mark an order paid. Deposits for custom cakes, refunds, chargebacks and failed/abandoned payments remain future work.

## Local demo persistence and privacy

Only fictitious details should be entered. Cart keys: `dsams-demo-cart-id`, `dsams-demo-cart-items`, `dsams-demo-cart-updated-at`. Orders: `dsams-demo-orders` (at most 20). Enquiries: `dsams-demo-enquiries` (at most 30). Careers: `dsams-demo-job-applications` (at most 20). These records are not encrypted and are not real business records. No email, SMS, delivery, payment, analytics or external form request is sent. Local fonts and photography avoid third-party requests during normal browsing.

Blocked cart storage produces a visible warning and an in-memory basket. Order, enquiry or job-application save failure reports an error rather than inventing a durable success. Confirmation offers local demo-order deletion through the service interface. To clear all demo content, use browser site-data settings or the README reset command. There is no automatic retention expiry; purge shared demonstration devices after each session.

## Adapter replacement checklist

1. Confirm approved API capabilities with BOMI; no changes to BOMI are authorised by this document.
2. Implement transport/DTO adapters behind the contracts, including auth/token and CSRF policies where relevant.
3. Decide server/client composition boundaries. Never bundle server credentials in imported client services.
4. Introduce authoritative quote/stock/fulfilment/slot flows and idempotent order creation.
5. Replace `demonstration` status explicitly and review every success/failure message.
6. Separate local demo mode from production; do not silently submit previously stored demo/customer payloads.
7. Implement privacy, consent, retention, abuse protection and secure order lookup.
8. Add contract tests against agreed API fixtures, integration tests in an approved environment, accessibility and owner acceptance tests.
9. Obtain separate approval for payment/authentication and any BOMI work before activating real transactions.
