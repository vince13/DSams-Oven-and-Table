# D Sams — consolidated acceptance report

**Date:** 2026-12-30  
**Technical recommendation:** **GO** for connected technical acceptance of the current D Sams storefront integration.  
**Release recommendation:** **GO** — owner authorized push/deploy on 30 December 2026. Production deployed at `7af4af4`.  
**Repository:** `DSams Oven & Table/` only. Parent BOMI remains `?? DSams Oven & Table/` with no parent staging or commits.

This report records evidence. Technical acceptance is not permission to deploy. Payments were not activated. No successful live order was placed.

## Implementation commits

| SHA | Summary |
| --- | --- |
| `109bce8` | Catalogue resilience, navigation, About review, core tests/docs |
| `1287104` | Connected verify ESM import |
| `2c154a7` | QA repairs, env diagnostics, demo enquiry routing, cache integrity tests |
| `f0b5cdd` | Release readiness SHA documentation |
| `48481ad` | E2E fixes, storefront status API tests, 50‑min QA harness |
| `cfaf98d` | BOMI credential guidance |
| `bb7eec5` | Acceptance report commit list |
| `1277696` | Full E2E evidence, remaining test corrections, documentation |
| `07f5c35` | Close-out commit SHA in acceptance documentation |
| `2012574` | Connected BOMI acceptance evidence and honest connected-mode catalogue copy |
| `7af4af4` | Record connected-acceptance commit SHA in release documentation |

`.env.local` remains gitignored and is not part of this commit.

## WP01 — Existing connection

| Item | Finding |
| --- | --- |
| `BOMI_API_URL` | `https://bomi-gtxf.onrender.com` |
| `BOMI_STOREFRONT_KEY_PREFIX` | Valid shape; matches issued D Sams prefix `sf_c27bf29d309daea4` |
| Local signing secret before this session | Present as placeholder `<issued-secret>` |
| Local signing secret after this session | Genuine issued secret installed from the approved local credential file for storefront `127c440f-…`. Secret not printed or committed. |
| Optional media base | Local placeholder. Current published product media resolve without it. |
| Client / signing | Existing HMAC-SHA256 BFF client retained. Integration was not rebuilt. |
| Production website | Already configured. `GET https://dsamsovenandtable.com/api/storefront/status` returned `configured: true`, `connected: true`, `catalogueAvailable: true`, `state: connected`. |

The signing secret was **valid and correctly associated with D Sams**. It was not missing on the production host, not associated with another storefront, and not left as a local placeholder after the approved credential file was applied.

## WP02 — BOMI-side configuration

Read-only hosted inspection. No BOMI security settings were changed and no extra permissions were granted.

| Check | Result |
| --- | --- |
| Storefront exists | `127c440f-a853-4794-a00b-53dacaed8564`, slug `dsams-oven-and-table` |
| Tenant / business | `b98b020f-3696-4309-bf8d-30870d0890fa` / `4f7342ef-3379-48dc-94df-ec7c6329c752` |
| Status / publication | `active` / `published` |
| Hostname | `dsamsovenandtable.com`, primary, active. `www` redirects to the apex. |
| Credential | `3b8f8b1e-d3ea-4c64-87af-e1d0749127f0`, prefix `sf_c27bf29d309daea4`, active, last used during this verification |
| Catalogue permission | `catalogue` enabled; 35 published storefront catalogue rows |
| Other capabilities | delivery, collection, guest checkout, order tracking, consent enabled; `online_payment` and `registered_accounts` disabled |
| Media | 37 approved public media rows. Published products currently use approved D Sams website image URLs. Five withdrawn relative `commerce/...` objects are not on the live catalogue. |
| BOMI API health | `/health` and `/health/ready` recovered after a free-plan cold start. Unsigned catalogue request: HTTP 401 `storefront_unauthorized`. |

20 December 2026 reports recorded this storefront as unpublished with an empty catalogue. That historical state is superseded by the 30 December 2026 hosted inspection above.

## WP03 — Connected verification

Original local failure, preserved:

```text
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
exit 2
placeholderSecret: true
```

After the genuine secret was installed through the approved local credential channel:

```text
Connected BOMI verification passed. {
  products: 35,
  catalogueHealth: 'healthy',
  browseMode: 'healthy',
  latencyMs: 1817
}
exit 0
```

| Requirement | Evidence |
| --- | --- |
| Authentication | Signed catalogue requests succeed. Invalid/unsigned requests return 401. |
| Storefront authorization | Checkout context `storefrontId` is `127c440f-a853-4794-a00b-53dacaed8564`. |
| Catalogue retrieval | 35 products returned from BOMI through the D Sams BFF. |
| Storefront identity | All 35 IDs match the D Sams tenant catalogue. |
| Names and prices | Exact match to hosted BOMI rows. Example: Party Jollof Rice `8a6e75ee-8a92-4739-af69-3ba44246dfbe` is **₦8,000** / `800000` minor units. The demonstration catalogue price for the same dish is ₦6,500. |
| Availability | 34 `available`, 1 `pre-order` (Wedding & Event Cake), matching BOMI `in_stock` / `made_to_order` / `preorder`. |
| Media | Product images load. Mapped sources are `/images/...`. Local `/images/jollof-rice.jpg` returned HTTP 200 `image/jpeg`. |
| Upstream errors | Unsigned BOMI 401. Demo product IDs rejected at checkout with 409 `stale_catalogue`. |
| No demonstration substitution | Zero `prod-` IDs. Catalogue IDs are BOMI UUIDs. |

### Local HEAD BFF confirmation

Current D Sams HEAD, with the genuine credential, retrieved the live catalogue through its own BFF:

| Check | Result |
| --- | --- |
| `GET /api/storefront/catalogue` | HTTP 200, `availability: healthy`, **35** products, **0** `prod-` IDs |
| Party Jollof Rice | `8a6e75ee-8a92-4739-af69-3ba44246dfbe`, `800000` minor units, `available` |
| `GET /api/storefront/status` | `configured: true`, `connected: true`, `state: connected`, `catalogueHealth: healthy` |
| `GET /api/storefront/checkout-context` | HTTP 200, `storefrontId` `127c440f-a853-4794-a00b-53dacaed8564`, 5 delivery zones, privacy/returns/terms |
| Demo product order | `POST /api/storefront/orders` with `prod-party-jollof` → **HTTP 409** `stale_catalogue`: “Demonstration products cannot be ordered on the connected storefront.” |
| Unknown product order | HTTP 409 `stale_catalogue`: “A product is no longer in the current catalogue.” |

No successful order was placed.

## WP04 — Customer journey

Verified against the live production site and the current local HEAD with the genuine credential.

**Catalogue**
- Production `/products` lists 35 items, including Party Jollof Rice at ₦8,000 and Weekend Bread Box at ₦11,000.
- Product page `/products/party-jollof-rice` shows BOMI variant IDs and option deltas that match hosted prices.
- Images load.
- No duplicate or `prod-` demonstration products.

**Resilience**
- Live fetch of 35 products, then BOMI origin forced unreachable: browse mode `degraded`, 35 cached products retained, status `temporarily_unavailable` / `catalogueHealth: degraded`.
- Live catalogue fetch used for orders failed with `CatalogueUnavailableError` in that condition, so cached browse data cannot authorize an order.
- Unavailable and degraded copy remains in `catalogue-availability.tsx`.

**Orders**
- Production and local checkout retrieve live BOMI collection points, five delivery zones, and privacy/returns/terms policies.
- Production checkout with Party Jollof Rice / Chicken / Regular showed **₦8,000**.
- Demo ID `prod-party-jollof` → HTTP 409, order not confirmed.
- Unknown UUID → HTTP 409, order not confirmed.
- Payments remain off (`paymentMethod: not_required` only if a later authorized order is placed). No successful order was submitted in this verification.

## Prior automated gates retained

These earlier gates remain part of the acceptance trail. Demo E2E is not a substitute for the connected BOMI evidence above.

| Gate | Result |
| --- | --- |
| `npm test` | **82/82 pass** |
| `npm run test:checkout` | **7/7 pass** |
| `npm run typecheck` | **Pass** |
| `npm run build` | **Pass** |
| Full demo E2E | **198 passed, 9 skipped, 0 failed**, 19.7 min, exit 0 |
| Evidence | `docs/qa-evidence-e2e-2026-12-30/` |

## WP05 — Corrections

| Defect | Correction |
| --- | --- |
| Local `.env.local` still used placeholder signing secret | Installed the genuine issued secret from the approved local credential file. Not committed. |
| Connected catalogue/product UI still used demonstration wording | Current HEAD now uses connected copy: published-catalogue pricing, “Loading your cart…”, and payment-not-taken wording. Demonstration wording remains for unconnected demo mode. |

No authentication bypass, hardcoded credential, or mock catalogue was introduced. BOMI publication, credentials, hostname binding and permissions were already correct and were left unchanged.

## Post-deploy production verification (`7af4af4`)

| Check | Result |
| --- | --- |
| GitHub `main` | `7af4af4b066fe402f9c697aed2de85989be3b1fb` |
| Vercel production | `dpl_7xZHh75ZND8Ay8z1YSAFyTmPjSj5` Ready on `https://dsamsovenandtable.com` |
| Connected smoke | Status, catalogue (35), jollof ₦8,000, demo order HTTP 409 — pass |
| Customer UI | Connected copy live; no demonstration site header on production pages |

## Remaining content items (not connection blockers)

- BOMI-published product descriptions still contain **sample** wording on many dishes (28/35 on 30 Dec 2026). See `docs/CONTENT-PLACEHOLDERS-INVENTORY.md`.
- BOMI-published privacy/terms (v1.0) still describe ordering as not open and enquiries as browser-only in places. Policies are published but text needs a BOMI content refresh.
- Careers compensation labels: empty BOMI `salaryLabel` showed **Awaiting confirmation** on production until the follow-up D Sams mapper fix (public wording: **Confirmed during recruitment**).
- About review banner removed in repository (`ownerApproved: true`); awaits next deploy.

## Classification

| Category | Items |
| --- | --- |
| **Completed and verified** | BOMI registration, publication, hostname, credential binding, connected catalogue, deploy, production smoke, degraded browse, stale-order rejection |
| **Owner approved** | Documentation set, About story, push/deploy authorization |
| **Follow-up content** | BOMI catalogue copy, published policy bodies, optional recruitment compensation labels |
| **Out of scope** | Payments, parent BOMI code commits unless separately authorized |

## Final technical acceptance

**GO** for technical acceptance of the connected D Sams × BOMI integration on production.

**GO** for release at `7af4af4`. Further D Sams and BOMI content deploys are expected for placeholder cleanup documented in `docs/CONTENT-PLACEHOLDERS-INVENTORY.md`.
