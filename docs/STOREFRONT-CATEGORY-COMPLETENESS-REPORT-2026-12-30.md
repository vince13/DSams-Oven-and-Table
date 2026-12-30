# D Sams storefront — category completeness report

**Date:** 30 December 2026  
**Scope:** `/restaurant`, `/bakery`, `/bread`, `/cakes` vs live BOMI catalogue (`35` published products)

## 1. Root cause — Bakery showing one product

**Confirmed defect (frontend classification).** All `35` published BOMI products use `productType: menu_item` without `attributes.kind`. `kindFrom()` in `map-catalogue.ts` treated every `menu_item` as `restaurant`, so collection pages that filter by `bread` / `cake` / `pastry` only retained `weekend-bread-box` via the special-case `categoryId === "bread-bundles"`. Bakery therefore showed **1** product while the API returned **35**.

**Not** missing BOMI publication, pagination (client paginates to completion), or API category filters (pages do not pass `?category=`).

## 2. Bread Shop and Cakes & Pastries

Same defect: **frontend issue**. After mapping fix, expected rendered counts from live API simulation:

| Collection | Products |
|------------|----------|
| Restaurant | 18 |
| Bakery | 17 |
| Bread | 7 |
| Cakes | 10 |

## 3. Restaurant page

**Partially correct behaviour, wrong reason.** Restaurant appeared “full” because it listed all `menu_item` rows as `restaurant`, not because routing used a different API. After fix, restaurant shows kitchen/drinks/bundles (`18`) and no longer lists bread/cake catalogue rows.

## 4. BOMI catalogue audit (summary)

| Classification | Count |
|----------------|-------|
| Published on storefront API | 35 |
| Dropped (no variants) | 0 |
| Wrong kind before fix | 34 (all non–bread-bundle menu items) |
| Data correction required | **None** for visibility — categories (`loaves`, `pastries`, `rice`, etc.) are already correct in BOMI |

Optional future improvement: set `attributes.kind` in BOMI for explicit overrides; not required for correctness when category slugs are authoritative.

## 5. API comparison across four pages

| Page | API call | Category query |
|------|----------|----------------|
| All four | `GET /api/v1/storefront/catalogue?limit=100&offset=*` | **None** (full catalogue) |

Default API `limit` is `50` when omitted; D Sams client requests `limit=100` and paginates until exhaustion.

## 6. Frontend findings

- Filtering is **in-process** in `catalogue-page.tsx` (now `productsForCollection`).
- Restaurant previously merged `menu.listMenuItems()` with bundles; redundant with unified filter.
- Category metadata for kind mapping already existed in `src/data/categories.ts` but was unused for BOMI mapping.

## 7. Corrections made (D Sams repo, not committed)

| File | Change |
|------|--------|
| `src/services/bomi/map-catalogue.ts` | `kindFromCatalogueProduct()` uses `getCategory(categorySlug)` for `menu_item` rows |
| `src/lib/catalogue-collections.ts` | Shared collection filter |
| `src/components/catalogue/catalogue-page.tsx` | Use shared filter; remove duplicate menu merge |
| Tests | `map-catalogue.test.mjs`, `catalogue-collections.test.mjs` |

**BOMI platform:** no change required for this defect.

## 8. Repository / commit status

Changes are **local in `DSams Oven & Table/`** only. **No commit, push, or deploy** per change control.

## 9. Automated tests

- `npm test` — unit tests including new mapping/collection cases (run locally before release).

## 10. Connected BOMI verification

Live fetch 30 Dec 2026: **35** products; post-fix simulated collection counts above.

## 11. Playwright

Not re-run against production in this pass. Use existing `tests/pages.spec.ts` + `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi` after deploy.

## 12. Before / after counts (rendered)

| Page | Before | After (expected) |
|------|--------|------------------|
| Restaurant | 35 | 18 |
| Bakery | 1 | 17 |
| Bread | 1 | 7 |
| Cakes | 0 | 10 |

## 13. Intentionally excluded

Products **unpublished** or **without variants** remain off the site (mapper returns null). None in current catalogue.

## 14. Remaining issues

- Deploy D Sams frontend with mapping fix to production for customer-visible correction.
- Playwright evidence on live host after deploy.
- `attributes.kind` in BOMI optional for operator clarity.

## 15. Deployment

1. Release D Sams Next.js app (Vercel) with mapping/collection changes only.  
2. No BOMI migration or catalogue data change required.  
3. Post-deploy: verify four URLs and connected BOMI test script.

## Finding classifications

| Item | Class |
|------|--------|
| Bakery single product | **Frontend issue** (kind mapping) |
| Bread/Cakes empty/partial | **Frontend issue** |
| Restaurant over-listing | **Frontend issue** |
| BOMI API / pagination | **Correctly excluded** (not defective) |
| Catalogue category assignments | **Correct** (no data-classification change needed) |