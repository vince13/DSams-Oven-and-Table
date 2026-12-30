# Release readiness — D Sams Oven & Table

**Status: NO-GO.** Technical acceptance is incomplete until connected BOMI verification passes. Push and deploy also require separate explicit owner authorization. Technical acceptance is not permission to deploy.

## Commits (implementation baseline)

| SHA | Description |
| --- | --- |
| `109bce8` | Catalogue resilience, navigation, About review, tests, docs |
| `1287104` | Connected verify script ESM import fix |
| `2c154a7` | Acceptance completion (QA repairs, diagnostics, enquiry demo routing) |
| `f0b5cdd` | Release readiness SHA documentation |
| `48481ad` | E2E assertion fixes and 50-minute harness |
| `cfaf98d` / `bb7eec5` | Credential guidance and acceptance report |
| `1277696` | Full demo E2E close-out and remaining connected-BOMI block |

See `docs/ACCEPTANCE-REPORT.md` for the full evidence trail.

## Repository boundary

- All changes live in **`DSams Oven & Table/`** only.
- Parent **`BOMI/`** repository must continue to show `?? DSams Oven & Table/` with no parent staging or commits.

## Production configuration checklist

| Item | Required |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production apex `https://dsamsovenandtable.com` (or explicit override) |
| `BOMI_API_URL` | Published BOMI API origin (HTTPS) |
| `BOMI_STOREFRONT_KEY_PREFIX` | `sf_` + 16 hex chars, matching issued credential |
| `BOMI_STOREFRONT_SIGNING_SECRET` | Genuine issued secret — **not** documentation placeholders |
| `BOMI_PUBLIC_MEDIA_BASE_URL` | Optional; required when BOMI returns relative `/media/...` paths |
| Vercel / host env | Mirror server-only BOMI vars; never `NEXT_PUBLIC_*` for secrets |
| `STOREFRONT_QA_DEMO` | **Unset** in production (QA harness only) |

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

Latest local result: **exit 2** — signing secret is still the placeholder `<issued-secret>`. Do not invent, log, or commit a secret. Do not weaken authentication to obtain a pass.

## Catalogue cache

- In-memory per process. Restart, deploy, or serverless cold start drops degraded snapshots.
- Browse cache is never used for order authorisation (`fetchLiveMappedCatalogue()` only).

## Automated acceptance gates (latest)

| Gate | Command | Result |
| --- | --- | --- |
| Unit | `npm test` | **82/82 pass** |
| Checkout | `npm run test:checkout` | **7/7 pass** |
| Typecheck | `npm run typecheck` | **Pass** |
| Build | `npm run build` | **Pass** |
| E2E demo | `npm run test:e2e` | **198 passed, 9 skipped, 0 failed** (19.7 min, exit 0) |
| Connected BOMI | `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi` | **Blocked** (exit 2, placeholder secret) |

Demo E2E is not production integration evidence.

## Deployment (only after owner authorization)

1. Confirm all gates above, including connected verification with the genuine secret.
2. Set production env vars on the host (Vercel or equivalent). Never commit `.env.local`.
3. Deploy the D Sams repository commit that passed those gates.
4. Smoke-check `/`, `/products`, `/menu`, `/checkout`, `/api/storefront/status` without exposing secrets.

## Rollback

1. Redeploy the previous host release (keep env vars unchanged unless the rollback is credential-related).
2. Or redeploy the prior Git commit from `DSams-Oven-and-Table`.
3. If BOMI is down after a bad catalogue deploy: connected mode shows **unavailable** browse (no demo substitution) until BOMI recovers.

## Owner decisions

- [ ] About story: set `ownerApproved: true` in `src/data/about-content.ts` after sign-off.
- [ ] Final legal policy publication.
- [ ] Genuine BOMI signing secret installed through the approved channel.
- [ ] Explicit **GO** for `git push` and production deploy.

## GO / NO-GO

**NO-GO** while connected BOMI verification is blocked.

Even after both technical gates pass, push and deploy remain unauthorized until the owner explicitly approves them.