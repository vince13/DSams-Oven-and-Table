# BOMI storefront integration

This site can run in **demonstration mode** (local sample catalogue and checkout) or **connected mode** (published BOMI storefront as the system of record).

## Environment variables

Set these **server-only** variables (never `NEXT_PUBLIC_*`):

| Variable | Purpose |
| --- | --- |
| `BOMI_API_URL` | BOMI API origin used for signed storefront requests |
| `BOMI_STOREFRONT_KEY_PREFIX` | Storefront credential prefix for this hostname |
| `BOMI_STOREFRONT_SIGNING_SECRET` | HMAC signing secret for storefront requests |
| `BOMI_PUBLIC_MEDIA_BASE_URL` | Optional media CDN/origin when BOMI returns relative media paths |

See `.env.example` for shape and notes. Do not commit real values.

Obtain the signing secret only through the approved BOMI storefront credential workflow for this hostname (Management → Storefront). Documentation placeholders such as `<issued-secret>` are rejected by `npm run test:connected-bomi`. Do not invent, commit, or log secrets.

## Current D Sams registration (verified 30 December 2026)

| Record | Value |
| --- | --- |
| BOMI API | `https://bomi-gtxf.onrender.com` |
| Storefront | `127c440f-a853-4794-a00b-53dacaed8564` |
| Tenant / business | `b98b020f-3696-4309-bf8d-30870d0890fa` / `4f7342ef-3379-48dc-94df-ec7c6329c752` |
| Hostname | `dsamsovenandtable.com` (primary, active) |
| Credential prefix | `sf_c27bf29d309daea4` |
| Credential | Active, bound only to this storefront |
| Publication | `published` / status `active` |
| Catalogue | 35 published products on this storefront |
| Capabilities | catalogue, delivery, collection, guest checkout, order tracking, consent enabled; online payment and registered accounts disabled |

The local signing secret is held only in gitignored env files. It is not recorded here.

## Behaviour summary

- When all three required variables are set, **only BOMI catalogue data** is shown. Demonstration products are not mixed in.
- If BOMI is unreachable and there is no safe in-process cache, customers see an **unavailable** catalogue message — not demo substitutes.
- If a previous successful catalogue fetch exists for the **same storefront key**, browsing may continue in **degraded** mode with a stale-data notice.
- **Checkout and orders** always re-fetch a live catalogue and validate lines before quote/order creation. Cached browse data is never order authority.
- The browser calls this origin only (`/api/storefront/*` BFF). Signing stays on the server.

## Key routes

| Route | Role |
| --- | --- |
| `/api/storefront/catalogue` | JSON catalogue with `availability` and `refreshedAt` |
| `/api/storefront/status` | Safe health summary (no secrets) |
| `/api/storefront/orders` | Guest order placement with live validation |
| `/api/storefront/media/*` | Proxied product media with allowlisting |
| `/api/storefront/checkout-context` | Delivery, collection, geography and published policies |

## Connected verification

Demo unit tests and Playwright QA use the demonstration catalogue. For production integration evidence:

```sh
# Load .env.local (or export vars), then:
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

This checks live catalogue load, status diagnostics, media URL normalisation, and confirms demo product IDs are absent. It does **not** place orders.

Latest local result (30 December 2026): **passed**. 35 products, `catalogueHealth: healthy`, `browseMode: healthy`. HTTP success alone is not treated as proof; the returned product IDs, names, prices and availability were matched to the D Sams BOMI storefront records.

Local HEAD BFF confirmation: `GET /api/storefront/catalogue` returned 35 healthy BOMI products; `GET /api/storefront/checkout-context` returned storefront `127c440f-a853-4794-a00b-53dacaed8564`; `POST /api/storefront/orders` with demonstration ID `prod-party-jollof` returned HTTP 409 `stale_catalogue`.

## Failure diagnosis

| Symptom | Likely cause |
| --- | --- |
| 503 `catalogue_unavailable` | BOMI down, cold start, or auth/publish issues; no cache |
| Degraded banner | Live fetch failed; last good cache served for browse |
| `catalogue_validation_unavailable` on checkout | Live validation could not reach BOMI — order blocked |
| `stale_catalogue` on checkout | Demo IDs, unknown products, or options that are no longer current |
| 401 `storefront_unauthorized` | Missing/invalid signing headers, revoked credential, or placeholder secret |
| 404 `storefront_not_published` | Storefront exists but is not published |
| Media 404 via proxy | Wrong media base URL, unpublished asset, or allowlist mismatch |
| Relative media path 404 in HTML | Set `BOMI_PUBLIC_MEDIA_BASE_URL` or ensure `BOMI_API_URL` resolves media paths |

Server logs use `[dsams.catalogue] live_fetch_failed` with a failure category (timeout, upstream_5xx, etc.). Unsigned BOMI catalogue requests return HTTP 401.

Current published product images are absolute `https://dsamsovenandtable.com/images/...` URLs (or the equivalent local `/images/...` path after mapping). `BOMI_PUBLIC_MEDIA_BASE_URL` remains optional until BOMI returns relative managed-media paths for published products.

## BOMI Moments customer integration (WP04, local only)

D Sams consumes the published BOMI Moments storefront contract through the same signed server-only BOMI client and the existing published App Hub deployment document. No BOMI credentials, internal IDs, storage paths or private object keys are sent to the browser.

- **Deployment gate:** Moments pages, home sections and BFF routes render only when the signed deployment includes a published `bomi.moments` placement of an approved type (`dedicated_page`, `page_section`, `embedded_component` or `navigation_item`). The dedicated page path comes from the placement `publicConfig.path`; absent, suspended, unpublished or malformed deployment entries fail closed (404 / not rendered).
- **Events discovery:** `/events` (or the published dedicated-page path) lists only events returned by BOMI's public storefront contract. Event cards show name, category, celebrant/organiser, date/time and approved cover preview.
- **Event detail and gallery:** `${eventsPath}/${slug}` shows event information, only approved gallery media via the same-origin BFF media proxy, and an empty state until approved photos exist. Pending, rejected, hidden or removed media are never returned by BOMI or rendered by D Sams.
- **Guest uploads:** the event page can request an event-specific guest upload link and QR from the D Sams BFF (`POST /api/apps/moments/events/:slug/upload-link`). The BFF calls the signed BOMI endpoint; the QR/link opens the stable BOMI guest upload route (`/moments/upload/:token`). Camera capture, upload validation, private storage and moderation remain entirely in BOMI; D Sams has no second upload system and requires no guest account.
- **BFF routes:** `GET /api/apps/moments/events`, `GET /api/apps/moments/events/:slug`, `GET /api/apps/moments/events/:slug/media/:reference?derivative=thumbnail|original`, `POST /api/apps/moments/events/:slug/upload-link`. Responses are strictly validated, fail closed on malformed/auth/timeout/5xx responses, and use `Cache-Control: private, no-store`; binary media is proxied with allowlisted image content types and `X-Content-Type-Options: nosniff`.
- **Local verification:** `node scripts/verify-moments-bff-integration.mjs` starts a local signed mock BOMI API and production D Sams server to verify placement gating, gallery rendering, media proxying, QR/upload-link flow, failure modes and mobile/tablet/desktop layout with Playwright. `npm test` includes strict contract and placement tests. All changes are local and not pushed or deployed.

## Future capabilities

Payments, accounts, recruitment transmission, and kitchen routing remain separate authorised steps. This repository consumes the published Storefront Commerce API only.
