# Catalogue availability and checkout integrity

## Customer-visible states

| State | Browse | Checkout |
| --- | --- | --- |
| **Healthy** | Live BOMI data | Live validation |
| **Degraded** | Last successful in-process snapshot for this storefront key, with stale notice and refresh time when known | Live validation required; stale browse does not authorise prices |
| **Unavailable** | Service message; contact/enquiry links preserved | Blocked with clear error if live BOMI cannot be reached |
| **Demo** (not configured) | Local demonstration catalogue | Local demo checkout rules |

## Cache rules

- Cache is **in-memory per server process**, keyed by `BOMI_STOREFRONT_KEY_PREFIX`.
- Changing storefront credentials or redeploying clears the cache.
- **Deploy/restart/serverless instance replacement** removes the cache — degraded browse is best-effort per instance, not durable.
- Cache is **not** shared across tenants or storefronts.
- Demo mode does not use this cache.

### Integrity guarantees

| Rule | Behaviour |
| --- | --- |
| Storefront isolation | Cache entries include `storefrontKey`; another prefix never reads them |
| Failed refresh | Live fetch errors **do not** overwrite an existing valid snapshot |
| Successful refresh | Replaces the snapshot atomically on successful `mapBomiCatalogue` |
| Healthy labelling | UI shows **degraded** + refresh time when serving cache after live failure |
| Orders | `fetchLiveMappedCatalogue()` only — browse cache never authorises checkout |

## Implementation map

- `src/services/bomi/catalogue-resilience.ts` — live fetch, retry, cache, browse loader
- `src/services/bomi/safe-catalogue.ts` — page-level snapshot (`healthy` / `degraded` / `unavailable`)
- `src/services/bomi/order-guard.ts` — line validation against live products
- `src/components/catalogue/catalogue-availability.tsx` — customer notices
- `src/app/api/storefront/orders/route.ts` — `fetchLiveMappedCatalogue()` before orders

## Status endpoint

`/api/storefront/status` exposes:

- Connection state (`connected`, `temporarily_unavailable`, etc.)
- `catalogueHealth`, `catalogueBrowseable`
- `lastCatalogueRefresh` (ISO timestamp when known)
- `failureCategory` where useful

No signing secrets, upstream bodies, or stack traces are returned.