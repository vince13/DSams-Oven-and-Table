# Publish connected policy v1.1 in BOMI

Production still serves **websitePolicies v1.0** (2026-12-21). Guest checkout records that version on consent. The connected storefront needs **v1.1** bodies in BOMI.

## Source text (owner-approved connected wording)

Use the bodies in [`src/lib/website-policy-drafts.ts`](../../src/lib/website-policy-drafts.ts) (`PRIVACY_POLICY_DRAFT`, `TERMS_POLICY_DRAFT`, `REFUNDS_POLICY_DRAFT`, `ALLERGENS_POLICY_DRAFT`).  
Suggested published metadata:

| Policy | Version | Updated |
| --- | --- | --- |
| Privacy | `1.1` | `2026-12-30` |
| Terms | `1.1` | `2026-12-30` |
| Refunds | `1.1` | `2026-12-30` |
| Allergens | `1.1` | `2026-12-30` |

## Steps (BOMI Management)

1. Open **Storefront → Delivery** for D Sams Oven & Table.
2. For each policy: paste the updated body, set version **1.1**, save draft if required, tick **owner approval**, click **Publish this policy**.
3. Confirm `GET /api/v1/storefront/site-content` on production returns version **1.1** for all four keys.
4. Place a test guest order and verify checkout stores privacy/terms version **1.1**.

## If publish shows “A conflicting record already exists”

That usually means checkout policy version **1.0** is already stored for the same policy type. Either:

1. Set version to **1.1** (recommended for new wording), then publish again, or  
2. Deploy the BOMI server fix that **updates** an existing `commerce_policy_versions` row when the same version is republished (see `createPolicyVersion` in `apps/server/.../customers.ts`).

Website wording in `publicConfig` may still save even when the checkout version step fails — check the error message. Both website pages and checkout consent need the same version active.

## Do not

- Change payment-provider configuration.
- Publish from the D Sams repo alone (policy pages read BOMI when published policies exist).