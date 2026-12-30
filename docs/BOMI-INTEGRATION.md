# BOMI storefront integration

This site can run in **demonstration mode** (local sample catalogue and checkout) or **connected mode** (published BOMI storefront as the system of record).

## Environment variables

Set these **server-only** variables (never `NEXT_PUBLIC_*`):

| Variable | Purpose |
| --- | --- |
| `BOMI_API_URL` | BOMI API origin used for signed storefront requests |
| `BOMI_STOREFRONT_KEY_PREFIX` | Storefront credential prefix for this hostname |
| `BOMI_STOREFRONT_SIGNING_SECRET` | HMAC signing secret for storefront requests |
| `BOMI_MEDIA_BASE_URL` | Optional media CDN/origin when BOMI returns relative `/media/...` paths |

See `.env.example` for shape and notes. Do not commit real values.

Obtain the signing secret only through the approved BOMI storefront credential workflow for this hostname (Management → Storefront). Documentation placeholders such as `<issued-secret>` are rejected by `npm run test:connected-bomi`. Do not invent, commit, or log secrets.

## Behaviour summary

- When all three required variables are set, **only BOMI catalogue data** is shown. Demonstration products are not mixed in.
- If BOMI is unreachable and there is no safe in-process cache, customers see an **unavailable** catalogue message — not demo substitutes.
- If a previous successful catalogue fetch exists for the **same storefront key**, browsing may continue in **degraded** mode with a stale-data notice.
- **Checkout and orders** always re-fetch a live catalogue and validate lines before quote/order creation. Cached browse data is never order authority.
- The browser calls this origin only (`/api/storefront/*` BFF). Signing stays on the server.

## Key routes

| Route | Role |
| --- | --- |
| `/api/storefront/catalogue` | JSON catalogue with `availability` and `refreshedAt` |
| `/api/storefront/status` | Safe health summary (no secrets) |
| `/api/storefront/orders` | Guest order placement with live validation |
| `/api/storefront/media/*` | Proxied product media with allowlisting |

## Connected verification

Demo unit tests and Playwright QA use the demonstration catalogue. For production integration evidence:

```sh
# Load .env.local (or export vars), then:
RUN_CONNECTED_BOMI=1 npm run test:connected-bomi
```

This checks live catalogue load, status diagnostics, media URL normalisation, and confirms demo product IDs are absent. It does **not** place orders.

## Failure diagnosis

| Symptom | Likely cause |
| --- | --- |
| 503 `catalogue_unavailable` | BOMI down, cold start, or auth/publish issues; no cache |
| Degraded banner | Live fetch failed; last good cache served for browse |
| `catalogue_validation_unavailable` on checkout | Live validation could not reach BOMI — order blocked |
| Media 404 via proxy | Wrong media base URL, unpublished asset, or allowlist mismatch |
| Relative `/media/...` 404 in HTML | Set `BOMI_MEDIA_BASE_URL` or ensure `BOMI_API_URL` resolves media paths |

Server logs use `[dsams.catalogue] live_fetch_failed` with a failure category (timeout, upstream_5xx, etc.).

## Future capabilities

Payments, accounts, recruitment transmission, and kitchen routing remain separate authorised steps. This repository consumes the published Storefront Commerce API only.