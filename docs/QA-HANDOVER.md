# QA handover

Last updated: 2026-12-30 — full demo E2E 198 passed / 9 skipped / 0 failed; connected BOMI still blocked on genuine signing secret. Evidence: `docs/ACCEPTANCE-REPORT.md` and `docs/qa-evidence-e2e-2026-12-30/`.

## Automated checks

```sh
npm ci
npm test
npm run test:checkout
npm run typecheck
npm run build
npm run test:e2e
```

Connected BOMI (optional, requires credentials):

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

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

## Manual checks still required

- Owner approval of About story (`src/data/about-content.ts` → `ownerApproved`)
- WCAG screen-reader pass on mobile menu (focus trap, Escape)
- Owner review of degraded/unavailable copy on real devices
- Connected checkout on staging with test customer details only
- Print menu from Chrome (A4) after content changes

## Rerun screenshots

```sh
npm run test:visual
```

Artifacts: `playwright-report/`, `test-results/` (gitignored).