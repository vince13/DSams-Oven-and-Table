# Release readiness — D Sams Oven & Table

**Status: NO-GO** until acceptance gates below are green and the owner authorizes push/deploy.

## Commits (implementation baseline)

| SHA | Description |
| --- | --- |
| `109bce8` | Catalogue resilience, navigation, About review, tests, docs |
| `1287104` | Connected verify script ESM import fix |
| `2c154a7` | Acceptance completion (QA repairs, diagnostics, enquiry demo routing) |

## Repository boundary

- All changes live in **`DSams Oven & Table/`** only.
- Parent **`BOMI/`** repository: do not stage or commit the nested folder.

## Production configuration checklist

| Item | Required |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production apex `https://dsamsovenandtable.com` (or explicit override) |
| `BOMI_API_URL` | Published BOMI API origin (HTTPS) |
| `BOMI_STOREFRONT_KEY_PREFIX` | `sf_` + 16 hex chars, matching issued credential |
| `BOMI_STOREFRONT_SIGNING_SECRET` | Issued secret — **not** documentation placeholders |
| `BOMI_PUBLIC_MEDIA_BASE_URL` | Optional; required when BOMI returns relative `/media/...` paths |
| Vercel / host env | Mirror server-only BOMI vars; never `NEXT_PUBLIC_*` for secrets |
| `STOREFRONT_QA_DEMO` | **Unset** in production (QA harness only) |

Run connected verification before release:

```sh
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

If env contains placeholders like `<issued-secret>`, the script exits **2** before contacting BOMI.

## Catalogue cache (architectural note)

- Cache is **in-memory per process**. Restart, deploy, or serverless cold start **drops** degraded snapshots.
- Acceptable short-term resilience; not a cross-instance SLA.
- Browse cache is **never** used for order authorisation (`fetchLiveMappedCatalogue()` only on checkout).

## Automated acceptance gates

| Gate | Command | Target |
| --- | --- | --- |
| Unit | `npm test` | All pass |
| Typecheck | `npm run typecheck` | Pass |
| Build | `npm run build` | Pass |
| Checkout | `npm run test:checkout` | All pass |
| E2E demo | `npm run test:e2e` | All **201** pass (50‑min harness; `STOREFRONT_QA_DEMO`, `BOMI_*` cleared) |
| Connected BOMI | `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi` | Pass against live storefront (real signing secret required) |

Full evidence summary: `docs/ACCEPTANCE-REPORT.md`.

## Rollback

1. Revert the deployment to the previous Vercel/host release (keep env vars unchanged).
2. Or redeploy the prior Git tag/commit from `DSams-Oven-and-Table`.
3. If a bad catalogue deploy: site falls back to **unavailable** browse (no demo substitution) until BOMI recovers.

## Owner decisions (WP03)

- [ ] About story: set `ownerApproved: true` in `src/data/about-content.ts` after sign-off.
- [ ] Navigation, menu TV/print, imagery, and legal pages reviewed on real devices.
- [ ] Explicit **GO** for `git push` and production deploy.

## GO / NO-GO recommendation

**NO-GO** while:

1. `test:connected-bomi` fails (currently: env placeholders or BOMI 4xx until real credentials are set).
2. Full E2E suite has not completed green in demo QA mode.

**GO** when all gates pass and the owner signs WP03 + WP04.