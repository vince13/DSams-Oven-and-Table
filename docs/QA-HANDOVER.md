# QA handover — 2 December 2026

## Status

The standalone frontend is demo-only. No backend, BOMI connection, payment, real order/enquiry transmission or recruitment submission was added. The latest bounded browser suite passed across mobile, tablet and desktop viewports.

## Verified checks

| Check | Result |
| --- | --- |
| `npm test` | 43 passed — adapters, option pricing, enquiry validation |
| `npm run test:checkout` | 7 passed — pure checkout/input validation |
| `npm run typecheck` | Passed |
| `npm run build` | Passed; all routes generated/compiled, including `/careers` and eight role pages |
| `npm run test:e2e -- tests/careers.spec.ts` | 9 passed across 375/768/1440 — footer-only link, filtering/search, role detail, validation, local save and zero transmissions |
| `npm run test:e2e -- --workers=2` | 154 passed, 2 expected skips; all three projects completed inside the 15-minute harness deadline |
| Careers visual review | Desktop and mobile full-page captures inspected; no horizontal overflow |

The two skips are the mobile-navigation tests on desktop, which intentionally use inline navigation instead.

## Careers coverage added in this continuation

- Eight vacancies: Baker, Chef, Head Chef, Waitress, Waiter, Cashier, Supervisor — HR, Training & Operations, and Cleaner.
- Full role pages with summary, responsibilities, requirements, helpful experience, reporting line, work pattern and opening count.
- Searchable and department-filterable roles list.
- Validated demonstration application form; state is saved only to `dsams-demo-job-applications` with a `DS-JOB-XXXXXX` local reference.
- Explicit wording that no application reaches D Sams and no personal data leaves the browser for transmission.
- Careers appears in the footer only, not the main header or mobile navigation.
- Admin/HR careers records and live recruitment transmission remain future work.

## Browser and visual evidence

The full suite captured page, catalogue, product, cart, checkout, confirmation, enquiry, careers and role screenshots under `test-results/`. Generate labelled contact sheets after a run with:

```sh
npm run test:visual
```

The latest sampled captures show no obvious layout break at 375, 768 or 1440px. Screenshots and reports are generated artifacts, not source. This is not a pixel-diff suite or a WCAG audit.

## Remaining limitations

- Automated checks do not replace assistive-technology testing, real-device testing or business-owner acceptance.
- Product, menu, image, opening-hours, contact and delivery content still requires owner approval where not already supplied.
- All eight recruitment specifications, employment terms and application questions require owner/HR approval before live hiring.
- Job applications must never use public browser storage in production. A future recruitment adapter needs secure transmission, access control, retention/deletion rules and a candidate privacy notice.
- No real payment, order, enquiry or application transmission is implemented. Do not connect this demo to a live system by simply changing a URL.

## Reproduce

Use fictitious data only. Build first, ensure port 3199 is free, then run:

```sh
npm run build
npm test
npm run test:checkout
npm run test:e2e -- --workers=2
npm run test:visual
```

For narrower reruns:

```sh
npm run test:e2e -- tests/careers.spec.ts
npm run test:e2e -- --project=mobile-375 --workers=2
npm run test:e2e -- --project=desktop-1440 --workers=2
```

The harness starts its own production server at `http://127.0.0.1:3199`, refuses to reuse an unrelated process, and stops its children afterward. The demo itself runs on the port given to `npm run dev` or `npm start`; see the README.
