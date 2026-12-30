# Project review (summary)

Independent Next.js customer site for D Sams Oven & Table. Repository: [DSams-Oven-and-Table](https://github.com/vince13/DSams-Oven-and-Table.git).

## Architecture

- **App Router** pages under `src/app/`
- **Service adapters** under `src/services/` (`demo` vs BOMI-backed implementations)
- **BFF** under `src/app/api/storefront/` for signed BOMI access
- **Sample data** under `src/data/` for demonstration mode only

## Design decisions

1. **BOMI as authority when connected** — no silent fallback to demonstration catalogue on failure.
2. **Browse vs order** — stale in-process cache may support browsing; orders always revalidate live BOMI.
3. **Guest checkout** — `paymentMethod: not_required` until payment is separately authorised.
4. **Media** — BOMI URLs proxied through `/api/storefront/media/` with origin allowlisting; relative paths resolved via API/media base URL.
5. **Content governance** — About story flagged until `aboutContentMeta.ownerApproved`; legal policies use a separate publication workflow.

## Related documentation

- `docs/BOMI-INTEGRATION.md` — env vars and operations
- `docs/CATALOGUE-RESILIENCE.md` — availability states and cache
- `docs/QA-HANDOVER.md` — test commands and coverage
- `docs/ASSETS.md` — photography and replacements (when present)
- `README.md` — local run and walkthrough

## Historical note

Earlier analysis referenced missing docs; the files above replace `FUTURE-BOMI-INTEGRATION.md` naming with current behaviour-focused guides.