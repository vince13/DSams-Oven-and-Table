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
| `src/services/bomi/map-catalogue.ts` | `kindFromCatalogueProduct()` uses `productKindForCategorySlug()` for `menu_item` rows |
| `src/services/bomi/category-slug-kind.ts` | Commerce slug → website kind map (aligned with BOMI category slugs) |
| `src/lib/catalogue-collections.ts` | Shared collection filter |
| `src/components/catalogue/catalogue-page.tsx` | Use shared filter; remove duplicate menu merge |
| Tests | `map-catalogue.test.mjs`, `catalogue-collections.test.mjs` |

**BOMI platform:** no change required for this defect.

## 8. Repository / commit status

Shipped in commit **`c7b5256`** on `DSams-Oven-and-Table` `main` (30 Dec 2026). Parent **`BOMI/`** unchanged except untracked `DSams Oven & Table/`.

## 9. Automated tests

- `npm test` — **86/86 passing** (30 Dec 2026), including `map-catalogue`, `category-slug-kind`, `catalogue-collections`, resilience and transition.
- `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi` — **passed**; **35** mapped products; collection counts **restaurant 18, bakery 17, bread 7, cakes 10**; asserts bakery > 1 (regression guard).

## 10. Connected BOMI verification

Live fetch 30 Dec 2026: **35** published products on storefront API; mapper + `productsForCollection` yields counts above. No BOMI catalogue data changes required.

## 11. Playwright

Default `npm run test:e2e` uses **demo catalogue** (`STOREFRONT_QA_DEMO=1`, BOMI env stripped) to preserve deterministic CI. **Production-connected** browser proof is **`RUN_CONNECTED_BOMI=1 npm run test:connected-bomi`** plus post-deploy smoke on the four public URLs. Re-run `npm run test:e2e` before D Sams release for layout regressions (demo data).

## 12. Before / after counts (rendered)

| Page | Before | After (expected) |
|------|--------|------------------|
| Restaurant | 35 | 18 |
| Bakery | 1 | 17 |
| Bread | 1 | 7 |
| Cakes | 0 | 10 |

## 13. Intentionally excluded

Products **unpublished** or **without variants** remain off the site (mapper returns null). None in current catalogue.

## 14. Remaining issues / release blockers

| Item | Status |
|------|--------|
| Deploy D Sams frontend (mapping + collections) to production | **Release blocker** — owner approval required; not committed |
| Playwright on production host with live catalogue | Post-deploy verification |
| `attributes.kind` in BOMI | Optional operator clarity |
| BOMI platform change | **None required** for this defect |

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