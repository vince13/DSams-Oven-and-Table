# Release readiness — D Sams Oven & Table

**Technical status: GO** for connected integration acceptance.  
**Release status: NO-GO** for push and deploy until the owner separately authorizes those actions.  
Technical acceptance is not permission to deploy.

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

`.env.local` is gitignored and must stay uncommitted.

See `docs/ACCEPTANCE-REPORT.md` for the full evidence trail.

## Repository boundary

- All changes live in **`DSams Oven & Table/`** only.
- Parent **`BOMI/`** repository must continue to show `?? DSams Oven & Table/` with no parent staging or commits.

## Production configuration checklist

| Item | Required | 30 Dec 2026 finding |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production apex `https://dsamsovenandtable.com` | Present locally |
| `BOMI_API_URL` | Published BOMI API origin (HTTPS) | Hosted API healthy after cold start |
| `BOMI_STOREFRONT_KEY_PREFIX` | `sf_` + 16 hex chars, matching issued credential | Matches D Sams credential |
| `BOMI_STOREFRONT_SIGNING_SECRET` | Genuine issued secret — **not** documentation placeholders | Installed locally from the approved credential file; production host already authenticates |
| `BOMI_PUBLIC_MEDIA_BASE_URL` | Optional; required when BOMI returns relative media paths | Not required for the current published D Sams image URLs |
| Vercel / host env | Mirror server-only BOMI vars; never `NEXT_PUBLIC_*` for secrets | Production status is `connected` |
| `STOREFRONT_QA_DEMO` | **Unset** in production (QA harness only) | Unset for connected verification |

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

Latest local result: **passed** — 35 products, healthy catalogue, exit 0. Local HEAD BFF also returned storefront `127c440f-a853-4794-a00b-53dacaed8564` and rejected demonstration product `prod-party-jollof` with **HTTP 409** `stale_catalogue`. Do not invent, log, or commit a secret.

## Catalogue cache

- In-memory per process. Restart, deploy, or serverless cold start drops degraded snapshots.
- Browse cache is never used for order authorisation (`fetchLiveMappedCatalogue()` only).
- Live unreachable-BOMI check: browse continued in **degraded** mode from the last good snapshot; live order validation failed closed.

## Automated acceptance gates (latest)

| Gate | Command | Result |
| --- | --- | --- |
| Unit | `npm test` | **82/82 pass** |
| Checkout | `npm run test:checkout` | **7/7 pass** (previous close-out) |
| Typecheck | `npm run typecheck` | **Pass** |
| Build | `npm run build` | **Pass** (previous close-out) |
| E2E demo | `npm run test:e2e` | **198 passed, 9 skipped, 0 failed** (19.7 min, exit 0) |
| Connected BOMI | `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi` | **Passed** (35 products, healthy, exit 0) |

Demo E2E is not production integration evidence. Connected verification is.

## Deployment checklist (only after owner authorization)

Do not execute this list until the owner explicitly authorizes push and deploy.

1. Confirm the D Sams working tree is clean and the release commit SHA is the one named in the release-preparation report.
2. Confirm connected verification still passes with the genuine secret: `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi`.
3. Confirm production host env still has server-only `BOMI_API_URL`, `BOMI_STOREFRONT_KEY_PREFIX` and `BOMI_STOREFRONT_SIGNING_SECRET`. Never commit `.env.local`. Do not set `STOREFRONT_QA_DEMO` in production.
4. Push only the authorized D Sams commit to `https://github.com/vince13/DSams-Oven-and-Table.git`.
5. Deploy that same commit to the existing Vercel project `d-sams-oven-and-table`. Do not create a new project.
6. Do not activate Paystack, Moniepoint or any other payment provider.
7. Smoke-check `https://dsamsovenandtable.com/`, `/products`, `/products/party-jollof-rice`, `/menu`, `/checkout` and `/api/storefront/status` without exposing secrets.
8. Confirm `/api/storefront/status` is `connected`, the catalogue still returns 35 BOMI products, Party Jollof Rice still prices at ₦8,000, and demonstration `prod-` IDs remain absent.
9. Confirm a demonstration product ID is still rejected at checkout with HTTP 409.

## Rollback

1. Redeploy the previous Vercel production release. Keep host env vars unchanged unless the rollback is credential-related.
2. Or redeploy the prior D Sams Git commit from `DSams-Oven-and-Table`. The pre-release baseline on this branch is `07f5c35`. The connected-acceptance implementation commit is `2012574`.
3. If BOMI is down after a bad catalogue deploy: connected mode shows **unavailable** browse, with no demo substitution, until BOMI recovers, or **degraded** browse if a same-process snapshot exists.
4. Do not rotate or reprint the signing secret as part of rollback unless the owner separately authorizes a credential change.

## Owner decisions

- [ ] About story: set `ownerApproved: true` in `src/data/about-content.ts` after sign-off.
- [ ] Remaining sample wording in published catalogue descriptions and website policy presentation.
- [ ] Explicit **GO** for `git push` and production deploy.

## GO / NO-GO

**Technical GO** for the connected D Sams × BOMI integration.

**Release NO-GO** until the owner explicitly approves push and deploy. Do not activate payments as part of this release preparation.
