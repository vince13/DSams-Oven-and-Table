# QA handover

Last updated: 2026-12-30 — connected BOMI verification passed against the published D Sams storefront. Demo E2E remains 198 passed / 9 skipped / 0 failed. Evidence: `docs/ACCEPTANCE-REPORT.md` and `docs/qa-evidence-e2e-2026-12-30/`.

Technical acceptance of the connection is not permission to deploy.

## Automated checks

```sh
npm ci
npm test
npm run test:checkout
npm run typecheck
npm run build
npm run test:e2e
```

Connected BOMI (requires the genuine server-only credentials in `.env.local`):

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

Latest connected result: **passed**, 35 products, `catalogueHealth: healthy`. Placeholder secrets still exit 2.

Playwright projects: `mobile-375`, `tablet-768`, `desktop-1440` at `http://127.0.0.1:3199`.

## New / extended coverage

| Area | Location |
| --- | --- |
| Catalogue cache / degraded browse | `src/services/bomi/catalogue-resilience.test.mjs` |
| BOMI mapping, media URL, status | `src/services/bomi/transition.test.mjs` |
| Header IA | `tests/navigation-header.spec.ts` |
| Menu TV / print roots | `tests/menu-modes.spec.ts` |
| About draft notice | `tests/about-content.spec.ts` |
| BFF status/catalogue (demo QA) | `tests/storefront-status.spec.ts` |
| Live BOMI smoke | `scripts/verify-connected-bomi.mjs` |

E2E harness: **50 minutes**; sets `STOREFRONT_QA_DEMO=1` and clears `BOMI_*` so demo catalogue tests do not call live BOMI. Latest full run: 198 passed, 9 skipped (viewport-specific), 0 failed.

## Connected checks completed on 30 December 2026

- Production and local HEAD returned the 35 D Sams BOMI products, not demonstration `prod-` IDs.
- Party Jollof Rice priced at ₦8,000 from BOMI, not the ₦6,500 demonstration price.
- Checkout context returned storefront `127c440f-a853-4794-a00b-53dacaed8564`, collection points and published policies.
- Local HEAD `POST /api/storefront/orders` with demonstration ID `prod-party-jollof` returned **HTTP 409** `stale_catalogue`. Unknown product IDs were also rejected with HTTP 409.
- Temporary BOMI failure after a successful fetch served degraded browse cache and blocked live order validation.
- Product images loaded from `/images/...`.

Do not place a live paid order. Payments remain disabled.

## Manual checks still required

- Owner approval of About story (`src/data/about-content.ts` → `ownerApproved`)
- Owner review of remaining sample wording in published catalogue descriptions
- WCAG screen-reader pass on mobile menu (focus trap, Escape)
- Owner review of degraded/unavailable copy on real devices
- Print menu from Chrome (A4) after content changes
- After any authorized deploy: smoke-check production connected copy and BOMI prices

## Rerun screenshots

```sh
npm run test:visual
```

Artifacts: `playwright-report/`, `test-results/` (gitignored).
