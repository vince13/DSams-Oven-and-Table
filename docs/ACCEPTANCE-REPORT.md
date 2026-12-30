# D Sams — consolidated acceptance report

**Date:** 2026-12-30  
**Technical recommendation:** **NO-GO** for technical acceptance (connected BOMI gate still blocked).  
**Release recommendation:** **NO-GO** for push/deploy (also requires separate owner authorization).  
**Repository:** `DSams Oven & Table/` only. Parent BOMI remains `?? DSams Oven & Table/` with no parent staging or commits.

This report records evidence. Technical acceptance is not permission to deploy.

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
| *(this close-out)* | Full E2E evidence, remaining test corrections, documentation |

## WP01 — Connected BOMI verification

| Item | Status |
| --- | --- |
| Placeholder detection | **Verified** — `placeholderSecret: true` |
| Live authentication, publication, hostname, catalogue | **Blocked** — genuine signing secret not supplied |
| Auth bypass / weakened controls | **Not introduced** |

Command:

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

Result: **exit 2**. Output (no secrets):

```text
Connected verification blocked: BOMI env is missing or still uses placeholders.
placeholderApiUrl: false
placeholderKeyPrefix: false
placeholderSecret: true
```

`.env.local` still contains `BOMI_STOREFRONT_SIGNING_SECRET=<issued-secret>`. Demo E2E results are **not** production integration evidence.

**Owner action:** supply the genuine BOMI-issued signing secret through the approved secure channel, then re-run the connected verification command.

## WP02 — Automated testing

| Gate | Result |
| --- | --- |
| `npm test` | **82/82 pass** |
| `npm run test:checkout` | **7/7 pass** |
| `npm run typecheck` | **Pass** |
| `npm run build` | **Pass** |
| Full E2E (207 tests, 3 viewports) | **198 passed, 9 skipped, 0 failed** in **19.7 min**, harness exit **0** |
| Connected BOMI | **Blocked** (exit 2) |

### First complete E2E run (not a timeout)

- Duration: 28.0 min. Harness exit **1**.
- Result: **196 passed, 3 failed, 8 skipped**.
- Failures:
  1. Mobile delivery checkout — Weekend Bread Box was not in the cart after a quick-add (cart showed 2 lines, not 3).
  2. Tablet option merge — Regular jollof line was missing; Large quantity was 2.
  3. Desktop mobile-nav test — `Open navigation menu` is hidden at 1440px; test waited 120s.
- Evidence: `docs/qa-evidence-e2e-2026-12-30/full-suite-run.txt` and the three `error-context` copies in that folder.

### Corrections

- `tests/helpers.ts` — wait until demo cart storage reflects the expected quantity after add.
- `tests/ordering.spec.ts` — wait after cinnamon, bread-box, and jollof option adds.
- `tests/navigation-header.spec.ts` — skip the mobile-menu test on `desktop-1440` (desktop uses inline navigation; covered by the desktop header test).

### Rerun

- Affected files across all three projects: **15 passed, 3 skipped**.
- Full suite: **198 passed, 9 skipped, 0 failed**, exit **0**.
- Evidence: `docs/qa-evidence-e2e-2026-12-30/full-suite-rerun-pass.txt`.

### Intentionally skipped E2E cases (replacement coverage)

| Skip | Reason | Replacement |
| --- | --- | --- |
| TV display / typography tests on `mobile-375` and `tablet-768` | Those specs require landscape TV viewports | Same tests run on `desktop-1440` |
| Desktop header “More” test on mobile/tablet | Inline desktop header is not shown below `lg` | `tests/navigation-header.spec.ts` desktop case on `desktop-1440` |
| Mobile navigation keyboard tests on `desktop-1440` | Menu button is `lg:hidden` | Same tests on `mobile-375` and `tablet-768` |

## WP03 — Resilience and order integrity

Verified by unit tests and implementation review. **Not** verified against a live BOMI storefront.

| Requirement | Evidence |
| --- | --- |
| Storefront-key cache isolation | `catalogue-resilience.test.mjs` |
| Failed refresh does not overwrite snapshot | same |
| Orders use live catalogue only | `orders/route.ts` + `order-guard.ts` |
| No demo substitution when configured | `safe-catalogue.ts`; QA uses `STOREFRONT_QA_DEMO` only |
| In-process cache limits | `docs/CATALOGUE-RESILIENCE.md` |

## WP04 — Customer-facing review (engineering, not owner sign-off)

Demo-mode E2E covers homepage, catalogues, menu print/TV, product images, mobile/desktop navigation, enquiries with privacy consent, careers listing, checkout, and legal `noindex` routes.

Still owner-gated:

- About story (`ownerApproved: false`; review banner remains).
- Final legal policy publication.
- Production photography and approved business facts.
- Live recruitment vacancies when BOMI publishes them.

## WP05 — Operations

Required production variables (values not recorded here): `BOMI_API_URL`, `BOMI_STOREFRONT_KEY_PREFIX`, `BOMI_STOREFRONT_SIGNING_SECRET`, optional `BOMI_PUBLIC_MEDIA_BASE_URL`, `NEXT_PUBLIC_SITE_URL`. Do not set `STOREFRONT_QA_DEMO` in production.

Deploy and rollback: `docs/RELEASE-READINESS.md`.

## Classification

| Category | Items |
| --- | --- |
| **Completed and verified** | Unit, checkout, typecheck, build, full demo E2E after corrections |
| **Implemented, not live-verified** | Connected catalogue, checkout revalidation against real BOMI, media fetch from BOMI |
| **Blocked** | Genuine BOMI signing secret |
| **Awaiting owner approval** | About content, legal publication, push/deploy authorization |
| **Out of scope** | Payments, parent BOMI changes, new infrastructure |

## Final technical acceptance

**NO-GO.** Full demo E2E now passes, but connected BOMI verification has not passed. Both technical gates are required.