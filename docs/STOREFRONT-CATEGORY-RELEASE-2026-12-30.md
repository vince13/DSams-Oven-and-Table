# Authorised release — storefront category visibility (30 Dec 2026)

**Owner decision:** APPROVED  
**Release acceptance:** **ACCEPTED**

## 1. Git

| Item | Value |
|------|--------|
| Classification mapping commit | `c7b5256` — Resolve owner-approved copy and catalogue collection mapping |
| Release verification commit | `68b07b9` — Add connected BOMI collection count checks for category release |
| Documentation commit | `ca87bcb` — Note category report shipped in c7b5256 |
| Release report commit | `ae8ffd3` — Document authorised production release for category visibility fix |
| **Remote HEAD** | `ae8ffd3f8b7ca8bddbc0449559cf38f47b4a59e4` |
| Remote | `https://github.com/vince13/DSams-Oven-and-Table.git` (`main`) |
| Push | Confirmed (`ca87bcb..ae8ffd3` on `origin/main`) |

## 2. Vercel production

| Item | Value |
|------|--------|
| Deployment ID (authorised CLI) | `dpl_A4Kuzf1Kj1oAw29eYjBMRTmFQKHW` |
| Deployment ID (current prod alias) | `dpl_GLzSmxA4EdnZUxneCCRiCyRBiDdp` (Git `main` after `ae8ffd3` push) |
| Status | **Ready** (production) |
| Alias | https://dsamsovenandtable.com |
| Inspector | https://vercel.com/vincents-projects-634c172c/d-sams-oven-and-table/GLzSmxA4EdnZUxneCCRiCyRBiDdp |
| Method | `npx vercel deploy --prod`, then Vercel Git auto-deploy on `main` |
| Deployed application commits | Category fix in `c7b5256`; prod build tracks `main` at `ae8ffd3` (docs-only delta after fix) |

## 3. Preflight (pre-commit)

- `npm test`: **86/86** pass  
- `RUN_CONNECTED_BOMI=1 npm run test:connected-bomi`: pass (35 products; collection counts 18/17/7/10)  
- No secrets or `.env.local` staged  
- BOMI platform: **no changes**

## 4. Production verification (rendered counts)

Verified via live site accessibility snapshot (`N of N items` status + product grid), 30 Dec 2026:

| Page | URL | Expected | Actual rendered |
|------|-----|----------|-----------------|
| Restaurant | /restaurant | 18 | **18 of 18** |
| Bakery | /bakery | 17 | **17 of 17** |
| Bread Shop | /bread | 7 | **7 of 7** |
| Cakes & Pastries | /cakes | 10 | **10 of 10** |

Spot checks: product titles, prices, variant “Choose options” links, enquiry-only cakes, images loading, footer/checkout copy unchanged. Bakery HTML lists **17** distinct `/products/*` hrefs matching rendered count. Product detail: `/products/classic-sandwich-loaf` loads (website slugs differ from naive kebab of display names). Mobile viewport emulation exercised during browser session (390×844).

## 5. Screenshots

Automated full-page screenshots via IDE browser timed out once; production evidence above uses live DOM/accessibility counts. Optional owner spot-check: four URLs on desktop and phone.

## 6. Regressions

- Unit suite re-run pre-release: **86/86**  
- Connected BOMI script: pass with bakery regression guard  

## 7. Defects / deviations

None blocking. Bakery pre-fix showed 1 product (frontend kind mapping); **resolved** in production.

## 8. Boundaries respected

No BOMI commits, migrations, catalogue data edits, payment changes, or `zList/` modifications.