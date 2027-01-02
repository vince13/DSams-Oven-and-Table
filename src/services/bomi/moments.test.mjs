import test from "node:test";
import assert from "node:assert/strict";
import {
  createMomentsUploadLink,
  loadMomentsEvent,
  loadMomentsEvents,
  loadMomentsMedia,
  normalizeMomentsEventDetailResponse,
  normalizeMomentsEventSummary,
  normalizeMomentsEventsResponse,
  normalizeMomentsUploadLinkResponse,
} from "./moments.ts";
import { normalizeAppDeployment } from "./deployments.ts";
import {
  approvedDedicatedMomentsPlacements,
  defaultMomentsBasePath,
  hasPublishedMomentsSurface,
  resolveMomentsDedicatedRoute,
} from "../../lib/moments-placement.ts";

const event = () => ({
  slug: "alpha-gala",
  name: "Alpha Gala",
  celebrantOrOrganizer: "Vincent",
  categoryLabel: "Birthday",
  eventDate: "2027-01-03",
  startTime: "18:00",
  endTime: "22:00",
  description: "A celebration.",
  uploadAvailable: true,
  approvedMediaCount: 2,
  coverReference: "MOM-A1A1A1A1A1",
  coverContentType: "image/jpeg",
  coverWidth: 80,
  coverHeight: 60,
});

const media = () => ({
  reference: "MOM-A1A1A1A1A1",
  contentType: "image/jpeg",
  width: 80,
  height: 60,
  byteSize: 1024,
  uploadedAt: "2027-01-03T19:00:00.000Z",
  hasThumbnail: true,
});

const link = () => ({
  token: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-",
  path: "/moments/upload/abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-",
  url: "https://bomi.example.test/moments/upload/abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-",
  qrSvg: "<svg xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"10\" height=\"10\"/></svg>",
  expiresAt: "2027-01-03T21:00:00.000Z",
  eventSlug: "alpha-gala",
});

const placement = (overrides = {}) => ({
  placementId: "p-1",
  placementType: "dedicated_page",
  name: "Events page",
  placementVersion: 1,
  publicConfig: { path: "/events", title: "Events at D Sams" },
  app: {
    appKey: "bomi.moments",
    name: "BOMI Moments",
    version: "1.0.0",
    iconAsset: null,
    contractVersion: "v1",
  },
  ...overrides,
});

const deployment = (placements) =>
  normalizeAppDeployment({
    contractVersion: "v1",
    generatedAt: "2027-01-02T00:00:00.000Z",
    channel: {
      id: "c-1",
      channelType: "storefront",
      adapterCode: "dsams_nextjs",
      name: "D Sams",
      storefrontId: "s-1",
      slug: "d-sams",
    },
    placements,
  });

test("strictly normalizes moments event contracts and rejects extra/unsafe fields", () => {
  const summary = normalizeMomentsEventSummary(event());
  assert.equal(summary.slug, "alpha-gala");
  assert.equal(summary.coverReference, "MOM-A1A1A1A1A1");
  assert.deepEqual(normalizeMomentsEventsResponse({ contractVersion: "v1", events: [event()] }), [summary]);
  assert.deepEqual(normalizeMomentsEventDetailResponse({ contractVersion: "v1", event: event(), media: [media()] }), {
    event: summary,
    media: [media()],
  });
  const largerMedia = { ...media(), byteSize: 5_000_000 };
  assert.equal(
    normalizeMomentsEventDetailResponse({ contractVersion: "v1", event: event(), media: [largerMedia] }).media[0]
      .byteSize,
    5_000_000,
  );
  assert.throws(() =>
    normalizeMomentsEventDetailResponse({
      contractVersion: "v1",
      event: event(),
      media: [{ ...media(), byteSize: 0 }],
    }),
  );

  const withInternalField = { ...event(), tenantId: "secret-tenant" };
  assert.throws(() => normalizeMomentsEventSummary(withInternalField));
  assert.throws(() => normalizeMomentsEventsResponse({ contractVersion: "v1", events: [event()], extra: true }));
  assert.throws(() => normalizeMomentsEventsResponse({ contractVersion: "v2", events: [event()] }));
  assert.throws(() => normalizeMomentsEventSummary({ ...event(), slug: "Bad Slug" }));
  assert.throws(() => normalizeMomentsEventSummary({ ...event(), eventDate: "2027-02-30" }));
  assert.throws(() => normalizeMomentsEventSummary({ ...event(), coverReference: "MOM-bad" }));
  assert.throws(() => normalizeMomentsEventSummary({ ...event(), coverReference: null }));
  assert.throws(() => normalizeMomentsEventSummary({ ...event(), approvedMediaCount: -1 }));
  assert.throws(() => normalizeMomentsEventSummary({ ...event(), startTime: "25:00" }));
  assert.throws(() => normalizeMomentsEventSummary({ ...event(), description: "x".repeat(2001) }));
  assert.throws(() =>
    normalizeMomentsEventDetailResponse({
      contractVersion: "v1",
      event: event(),
      media: [{ ...media(), objectKey: "tenant/moments/private.jpg" }],
    }),
  );
  assert.throws(() =>
    normalizeMomentsEventDetailResponse({
      contractVersion: "v1",
      event: event(),
      media: [{ ...media(), reference: "not-a-reference" }],
    }),
  );
});

test("strictly validates event upload link and QR payloads", () => {
  const normalized = normalizeMomentsUploadLinkResponse(link());
  assert.equal(normalized.eventSlug, "alpha-gala");
  assert.equal(normalized.url, link().url);
  assert.throws(() => normalizeMomentsUploadLinkResponse({ ...link(), token: "short" }));
  assert.throws(() =>
    normalizeMomentsUploadLinkResponse({ ...link(), url: "https://evil.example/moments/upload/x" }),
  );
  assert.throws(() =>
    normalizeMomentsUploadLinkResponse({ ...link(), url: `${link().url}?leak=1` }),
  );
  assert.throws(() =>
    normalizeMomentsUploadLinkResponse({
      ...link(),
      qrSvg: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    }),
  );
  assert.throws(() => normalizeMomentsUploadLinkResponse({ ...link(), expiresAt: "not-a-date" }));
  assert.throws(() => normalizeMomentsUploadLinkResponse({ ...link(), tenantId: "leak" }));
});

test("placement gating exposes only published dedicated/content placements", () => {
  const withDedicated = deployment([
    placement(),
    placement({ placementId: "sec", placementType: "page_section", publicConfig: { heading: "Moments" } }),
    placement({ placementId: "nav", placementType: "navigation_item", publicConfig: { label: "Events", href: "/events" } }),
  ]);
  assert.equal(hasPublishedMomentsSurface(withDedicated), true);
  assert.equal(defaultMomentsBasePath(withDedicated), "/events");
  assert.deepEqual(
    approvedDedicatedMomentsPlacements(withDedicated).map((entry) => entry.basePath),
    ["/events"],
  );
  assert.equal(resolveMomentsDedicatedRoute(withDedicated, "/events")?.kind, "discovery");
  const detail = resolveMomentsDedicatedRoute(withDedicated, "/events/alpha-gala");
  assert.equal(detail?.kind, "event");
  assert.equal(detail?.slug, "alpha-gala");
  assert.equal(resolveMomentsDedicatedRoute(withDedicated, "/events/alpha-gala/extra"), null);
  assert.equal(resolveMomentsDedicatedRoute(withDedicated, "/checkout"), null);
  assert.equal(resolveMomentsDedicatedRoute(withDedicated, "/events/Bad%20Slug"), null);

  assert.equal(hasPublishedMomentsSurface(deployment([])), false);
  assert.equal(defaultMomentsBasePath(deployment([])), null);
  assert.equal(resolveMomentsDedicatedRoute(null, "/events"), null);
  assert.equal(
    resolveMomentsDedicatedRoute(
      deployment([
        placement({
          app: {
            appKey: "bomi.moments",
            name: "BOMI Moments",
            version: "1.0.0",
            iconAsset: null,
            contractVersion: "v2",
          },
        }),
      ]),
      "/events",
    ),
    null,
  );
  assert.equal(
    resolveMomentsDedicatedRoute(
      deployment([placement({ publicConfig: { path: "https://evil.example/events" } })]),
      "/events",
    ),
    null,
  );
  assert.equal(
    hasPublishedMomentsSurface(
      deployment([placement({ placementType: "navigation_item", publicConfig: { label: "Events", href: "/events" } })]),
    ),
    false,
  );
  const sectionOnly = deployment([
    placement({ placementId: "sec", placementType: "page_section", publicConfig: { heading: "Moments" } }),
  ]);
  assert.equal(hasPublishedMomentsSurface(sectionOnly), true);
  assert.equal(defaultMomentsBasePath(sectionOnly), null);
});

test("signed BOMI moments client fails closed on auth, malformed and unavailable responses", async () => {
  const previous = {
    BOMI_API_URL: process.env.BOMI_API_URL,
    BOMI_STOREFRONT_KEY_PREFIX: process.env.BOMI_STOREFRONT_KEY_PREFIX,
    BOMI_STOREFRONT_SIGNING_SECRET: process.env.BOMI_STOREFRONT_SIGNING_SECRET,
    STOREFRONT_QA_DEMO: process.env.STOREFRONT_QA_DEMO,
  };
  const originalFetch = globalThis.fetch;
  const calls = [];
  process.env.BOMI_API_URL = "https://bomi.example.test";
  process.env.BOMI_STOREFRONT_KEY_PREFIX = "sf_test_prefix";
  process.env.BOMI_STOREFRONT_SIGNING_SECRET = "test-signing-secret";
  delete process.env.STOREFRONT_QA_DEMO;
  try {
    globalThis.fetch = async (url, init) => {
      const target = String(url);
      calls.push({ target, init });
      if (target.endsWith("/api/v1/storefront/moments/events")) {
        return Response.json({ contractVersion: "v1", events: [event()] });
      }
      if (target.endsWith("/api/v1/storefront/moments/events/alpha-gala")) {
        return Response.json({ contractVersion: "v1", event: event(), media: [media()] });
      }
      if (target.endsWith("/upload-link")) {
        return Response.json(link(), { status: 201 });
      }
      if (target.includes("/media/MOM-A1A1A1A1A1/content")) {
        return new Response(new Uint8Array([1, 2, 3]), {
          status: 200,
          headers: { "content-type": "image/jpeg" },
        });
      }
      return new Response("not found", { status: 404 });
    };

    const events = await loadMomentsEvents();
    assert.equal(events.status, "ready");
    assert.equal(events.events[0].slug, "alpha-gala");
    const detail = await loadMomentsEvent("alpha-gala");
    assert.equal(detail.status, "ready");
    assert.equal(detail.detail.media[0].reference, "MOM-A1A1A1A1A1");
    const upload = await createMomentsUploadLink("alpha-gala");
    assert.equal(upload.status, "ready");
    assert.equal(upload.link.eventSlug, "alpha-gala");
    const mediaResult = await loadMomentsMedia("alpha-gala", "MOM-A1A1A1A1A1", "thumbnail");
    assert.equal(mediaResult.status, "ready");
    assert.equal(mediaResult.contentType, "image/jpeg");
    assert.equal(calls.length, 4);
    for (const call of calls) {
      const headers = call.init.headers;
      assert.equal(headers["x-storefront-key"], "sf_test_prefix");
      assert.match(headers["x-storefront-signature"], /^[a-f0-9]{64}$/);
      assert.equal(call.init.cache, "no-store");
    }

    globalThis.fetch = async () => Response.json({ contractVersion: "v1", events: [{ ...event(), tenantId: "leak" }] });
    assert.equal((await loadMomentsEvents()).status, "invalid_response");

    globalThis.fetch = async () => Response.json({ contractVersion: "v1", event: event(), media: [media()] }, { status: 404 });
    assert.equal((await loadMomentsEvent("alpha-gala")).status, "not_found");

    globalThis.fetch = async () => Response.json({ code: "storefront_unauthorized" }, { status: 401 });
    assert.equal((await loadMomentsEvents()).status, "unavailable");
    assert.equal((await loadMomentsEvent("alpha-gala")).status, "unavailable");
    assert.equal((await createMomentsUploadLink("alpha-gala")).status, "unavailable");
    assert.equal((await loadMomentsMedia("alpha-gala", "MOM-A1A1A1A1A1", "thumbnail")).status, "unavailable");

    globalThis.fetch = async () => {
      throw new Error("aborted");
    };
    assert.equal((await loadMomentsEvents()).status, "unavailable");

    globalThis.fetch = async () => Response.json({ code: "upload_closed" }, { status: 409 });
    assert.equal((await createMomentsUploadLink("alpha-gala")).status, "upload_closed");

    globalThis.fetch = async () => Response.json({ code: "rate_limited" }, { status: 429 });
    assert.equal((await createMomentsUploadLink("alpha-gala")).status, "rate_limited");

    globalThis.fetch = async () =>
      new Response(new Uint8Array([1]), { status: 200, headers: { "content-type": "text/html" } });
    assert.equal((await loadMomentsMedia("alpha-gala", "MOM-A1A1A1A1A1", "thumbnail")).status, "invalid_response");
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
