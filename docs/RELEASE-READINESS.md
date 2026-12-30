# Release readiness — D Sams Oven & Table

**Technical status: GO** for connected integration acceptance.  
**Release status: GO** — owner authorized push and deploy on 30 December 2026.  
**Production deploy:** `7af4af4` (`dpl_7xZHh75ZND8Ay8z1YSAFyTmPjSj5` on Vercel project `d-sams-oven-and-table`).  
**Follow-up commit:** pending in repository (About approval, careers compensation wording, bakery/bread/cakes collection mapping, placeholder inventory). Deploy after push when ready.

Payments remain off. Do not activate payment providers as part of storefront release.

## Commits (implementation baseline)

| SHA | Description |
| --- | --- |
| `109bce8` | Catalogue resilience, navigation, About review, tests, docs |
| `1287104` | Connected verify script ESM import fix |
| `2c154a7` | Acceptance completion (QA repairs, diagnostics, enquiry demo routing) |
| `f0b5cdd` | Release readiness SHA documentation |
| `48481ad` | E2E assertion fixes and 50-minute harness |
| `cfaf98d` / `bb7eec5` | Credential guidance and acceptance report |
| `1277696` | Full demo E2E close-out |
| `07f5c35` | Close-out commit SHA in acceptance documentation |
| `2012574` | Connected BOMI acceptance evidence and honest connected-mode catalogue copy |
| `7af4af4` | Record connected-acceptance commit SHA in release documentation |

`.env.local` is gitignored and must stay uncommitted.

See `docs/ACCEPTANCE-REPORT.md` for the full evidence trail and `docs/CONTENT-PLACEHOLDERS-INVENTORY.md` for remaining generic wording.

## Repository boundary

- All changes live in **`DSams Oven & Table/`** only.
- Parent **`BOMI/`** repository must continue to show `?? DSams Oven & Table/` with no parent staging or commits.

## Production configuration checklist

| Item | Required | 30 Dec 2026 finding |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production apex `https://dsamsovenandtable.com` | Present |
| `BOMI_API_URL` | Published BOMI API origin (HTTPS) | Hosted API healthy after cold start |
| `BOMI_STOREFRONT_KEY_PREFIX` | `sf_` + 16 hex chars, matching issued credential | Matches D Sams credential |
| `BOMI_STOREFRONT_SIGNING_SECRET` | Genuine issued secret — **not** documentation placeholders | On production host; not committed |
| `BOMI_PUBLIC_MEDIA_BASE_URL` | Optional when relative media paths appear on catalogue | Not required for current published image URLs |
| Vercel / host env | Server-only BOMI vars; never `NEXT_PUBLIC_*` for secrets | Production status is `connected` |
| `STOREFRONT_QA_DEMO` | **Unset** in production | Unset |

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

Latest connected result before production deploy: **passed** — 35 products, healthy catalogue, exit 0.

## Automated acceptance gates (latest)

| Gate | Command | Result |
| --- | --- | --- |
| Unit | `npm test` | **84/84 pass** (includes careers compensation and category mapping) |
| Checkout | `npm run test:checkout` | **7/7 pass** |
| Typecheck | `npm run typecheck` | **Pass** |
| Build | `npm run build` | **Pass** (prior close-out) |
| E2E demo | `npm run test:e2e` | **198 passed, 9 skipped, 0 failed** |
| Connected BOMI | `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi` | **Passed** (35 products, healthy) |

## Post-deploy smoke (completed for `7af4af4`)

- `/api/storefront/status` → `connected`, catalogue healthy
- Catalogue → 35 BOMI UUID products, Party Jollof at ₦8,000
- Demonstration `prod-party-jollof` → HTTP 409 at orders API
- Customer pages no longer show “Frontend demonstration” header copy
- About still showed review banner until follow-up deploy (`ownerApproved: true` in pending commit)
- Careers role pages showed **Awaiting confirmation** for compensation until follow-up deploy

## Rollback

1. Redeploy previous Vercel production `dpl_9Nx8CGGQ7NkCtEcyHPBwqq5qEm1g` or an earlier ready deployment.
2. Or redeploy Git commit `07f5c35` / `2012574` / `7af4af4` from `DSams-Oven-and-Table`.
3. Keep host env vars unchanged unless rolling back credentials.
4. Do not rotate the signing secret as part of rollback unless separately authorized.

## Owner decisions (30 December 2026)

- [x] Owner approved acceptance/release documentation set.
- [x] Owner authorized push and production deploy (`7af4af4`).
- [x] About story approved for publication (`ownerApproved: true` in pending commit).
- [ ] Replace **sample** wording in BOMI-published catalogue descriptions (see placeholder inventory).
- [ ] Refresh BOMI **published** privacy/terms copy so they match live guest ordering (see placeholder inventory).
- [ ] Publish per-role compensation labels in BOMI when ready (`salaryLabel`).

## GO / NO-GO

**GO** for connected D Sams × BOMI integration on production.

**GO** for continued content and policy cleanup via BOMI and follow-up D Sams deploys. Payments remain **NO-GO** until separately authorized.