# Generic placeholders and review wording — engineer inventory

**Date:** 30 December 2026  
**Purpose:** After owner approval of site documentation and editorial copy, list remaining generic, sample, or internally oriented wording that still appears on the live site or in configuration. This is **not** a connected-integration blocker.

**Production baseline:** connected storefront deploy `7af4af4` (`dpl_7xZHh75ZND8Ay8z1YSAFyTmPjSj5`).

## Resolved in repository (awaiting next deploy)

| Item | Was | Fix |
| --- | --- | --- |
| About story banner | “Story copy in review” on `/about` | `src/data/about-content.ts` → `ownerApproved: true` removes the banner |
| Careers compensation | “Awaiting confirmation” on role pages when BOMI `salaryLabel` is empty | Public label is **Confirmed during recruitment** (`src/lib/careers-compensation.ts`) |
| Careers applicant privacy page | Internal repo/BOMI edit instructions on a public page | Removed; page shows customer-facing notice only |
| Bakery collection under-count | Bakery showed 1 product | Map `menu_item` rows from commerce category slugs (`category-slug-kind.ts`, `map-catalogue.ts`) |

## A. BOMI-published catalogue copy (highest customer visibility)

Live `/api/storefront/catalogue` returns **35** products. **28** descriptions or short descriptions still contain the word **“sample”** (and some mention illustrative plating). Examples:

- `party-jollof-rice` — “Our **sample** party-style jollof…”
- `weekend-bread-box` — “**sample** selection… image illustrates…”
- `wedding-and-event-cake` — “**sample** category…”

**Action:** Edit product copy in BOMI Management → Catalogue (or bulk content import). The D Sams frontend displays BOMI text as published; it does not strip sample wording.

## B. BOMI-published website policies (legal / operational)

Production `/privacy`, `/terms`, `/refunds`, and `/allergens` serve **published** BOMI `websitePolicies` version **1.0** (2026-12-21). Several paragraphs are **out of date** relative to the connected storefront, for example:

- Privacy/terms still state **online ordering is not open** and the catalogue is **not published for ordering**.
- Privacy still describes enquiry forms saving **only in the browser** (connected enquiries are submitted to the business).
- Terms still state products are **not yet offered for public ordering** while the live catalogue has 35 published products and guest checkout is available.

The repository files under `src/lib/website-policy-drafts.ts` and `docs/policies-63844/` are **fallback review drafts** only. They are not what production serves when BOMI has published policies.

**Action:** Update published policy bodies in BOMI storefront site content, bump versions, and re-smoke checkout consent recording.

## C. Website chrome and business metadata

| Location | Wording | Notes |
| --- | --- | --- |
| `src/app/page.tsx` | “map pin is still being confirmed” when hours exist but pin unset | Needs confirmed coordinates or softer customer copy |
| `src/app/products/[slug]/page.tsx` | “Collection times to be confirmed.” | Fulfilment timing copy |
| `src/components/layout/site-footer.tsx` | “Hours to be confirmed” / “Sample hours · to be confirmed” | When BOMI `openingHoursNote` is unset |
| `src/data/business.ts` | `hoursNote` demonstration string | Fallback when site content has no confirmed hours |
| `src/app/careers/page.tsx` | “Team photography is illustrative…” | Intentional disclaimer; keep unless real photography replaces assets |

## D. Demonstration-mode-only (must remain for QA)

These are correct when `STOREFRONT_QA_DEMO=1` or BOMI is not configured. They must **not** appear on production connected pages:

- Checkout “Use fictitious sample details” and fictitious address placeholders
- Catalogue footer “Demonstration menu…”
- Homepage blocks that switch on `connected === false`

**Verification:** `tests/pages.spec.ts` rejects “Awaiting confirmation” on customer pages; production smoke after deploy should show no demonstration header copy.

## E. BOMI recruitment admin (not public)

`apps/web/.../RecruitmentOpeningEditor.tsx` uses placeholder **“Awaiting confirmation”** for empty **Salary or compensation** when owners edit vacancies. That is appropriate internal guidance. Public careers pages must not echo that placeholder (fixed in D Sams mapper above).

## F. Documentation debt (repository only)

| Doc | Note |
| --- | --- |
| `docs/RELEASE-READINESS.md` | Updated after owner authorization and deploy |
| `docs/ACCEPTANCE-REPORT.md` | Historical NO-GO sections retained; see post-deploy addendum |
| `README.md` | Still describes demonstration routes and sample checkout addresses |
| `src/lib/website-policy-drafts.ts` | Marked review/unpublished; superseded on production by BOMI published policies |

## Suggested engineering order

1. Deploy D Sams HEAD with About approval, careers compensation, and category mapping fixes.
2. Refresh BOMI **published** privacy/terms (ordering and enquiry behaviour).
3. Replace **sample** wording in BOMI product descriptions (batch edit).
4. Confirm opening hours and map pin in BOMI site content; remove footer “sample hours” fallbacks.
5. Optional: set per-vacancy `salaryLabel` in BOMI recruitment when compensation is ready to publish.