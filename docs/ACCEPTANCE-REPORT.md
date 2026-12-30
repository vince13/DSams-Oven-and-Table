# D Sams — consolidated acceptance report

**Date:** 2025-12-30  
**Recommendation:** **NO-GO** for push/deploy (technical gate + owner content gate)  
**Repository:** `DSams Oven & Table/` only — parent BOMI untouched (`??` only).

## Implementation commits (baseline retained)

| SHA | Summary |
| --- | --- |
| `109bce8` | Catalogue resilience, navigation, About review, core tests/docs |
| `1287104` | Connected verify ESM import |
| `2c154a7` | QA repairs, env diagnostics, demo enquiry routing, cache integrity tests |
| `f0b5cdd` | Release readiness SHA documentation |
| `48481ad` | E2E fixes, storefront status API tests, 50‑min QA harness, acceptance report |
| `cfaf98d` | BOMI credential guidance in integration docs |

## WP01 — BOMI connected integration

| Item | Status |
| --- | --- |
| Placeholder detection | **Verified** — `BOMI_STOREFRONT_SIGNING_SECRET=<issued-secret>` blocks verify (exit **2**) |
| Live catalogue probe | **Blocked** — requires genuine signing secret via secure owner/BOMI process |
| Auth bypass | **Not introduced** |

**Evidence (local):** `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi` → `placeholderSecret: true`.

**Owner/BOMI action:** Install real `BOMI_STOREFRONT_SIGNING_SECRET`, confirm storefront publish, hostname binding, credential scopes; re-run connected verify.

## WP02 — Automated testing

| Gate | Result |
| --- | --- |
| `npm test` | **82/82 pass** (unit + integration) |
| `npm run test:checkout` | **7/7 pass** |
| `npm run typecheck` | **Pass** (last full build) |
| `npm run build` | **Pass** (last run in session) |
| Full E2E (201) | **Re-run in progress** after fixes (harness **50 min**); prior run **exit 124** at test ~119 |

**Fixes applied:** duplicate phone/mailto strict-mode assertions; mobile nav **Bread** label; demo `VERCEL_ENV` stripped in QA; new `tests/storefront-status.spec.ts`.

**Preserved prior failure evidence:** `test-results/` traces from timed-out run (phone, seo, mobile nav).

## WP03 — Resilience and order integrity

| Requirement | Implementation |
| --- | --- |
| Browse vs order separation | `loadBrowsableMappedCatalogue` vs `fetchLiveMappedCatalogue` + `assertLiveCatalogueItems` |
| No demo substitution when connected | `safe-catalogue` + `STOREFRONT_QA_DEMO` for QA only |
| Cache isolation | Keyed by `BOMI_STOREFRONT_KEY_PREFIX` |
| Failed refresh | Does not overwrite snapshot (**unit test**) |
| In-process cache limits | Documented — lost on restart/deploy/instance change |
| Customer states | `CatalogueAvailabilityNotice` healthy / degraded / unavailable |

## WP04 — Customer-facing UX (engineering review)

| Area | Status |
| --- | --- |
| Shop nav (Bakery, Bread, Shop all, More → Full menu, Custom order) | **Implemented** — E2E navigation specs pass in demo QA |
| About owner approval | **`ownerApproved: false`** — review banner remains |
| Legal policies | Separate publication workflow; careers privacy owner-approved wording on site |
| Product images | Responsive fallback component; BOMI media normalization |

**Outstanding owner decisions:** About story sign-off; final legal policy publication; production photography/content; recruitment live data when BOMI vacancies published.

## WP05 — Production checklist

See `docs/RELEASE-READINESS.md`, `docs/BOMI-INTEGRATION.md`, `docs/CATALOGUE-RESILIENCE.md`, `docs/QA-HANDOVER.md`.

**Deploy (when authorized):** Vercel/host with server-only `BOMI_*`, `NEXT_PUBLIC_SITE_URL`, no `STOREFRONT_QA_DEMO`.  
**Rollback:** Redeploy previous commit; env unchanged; expect unavailable browse if BOMI down (no demo fallback).

## Classification summary

| Category | Items |
| --- | --- |
| **Completed and verified** | Unit/checkout tests; catalogue resilience logic; navigation IA; demo QA isolation; enquiry demo routing; docs |
| **Implemented, pending full E2E** | Regression suite after 201-test completion |
| **Blocked (credentials)** | Connected BOMI verification |
| **Awaiting owner approval** | About content; legal publication; push/deploy authorization |
| **Out of scope** | Online payments; BOMI core changes; parent repo changes |