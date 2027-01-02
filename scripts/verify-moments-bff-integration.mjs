#!/usr/bin/env node
/**
 * WP04 local integration check: starts a mock signed BOMI API and the production D Sams
 * server, then verifies deployment-gated Moments pages, the D Sams BFF and failure modes.
 * No external network calls, credentials or deployment are used.
 */
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const keyPrefix = "sf_moments_local_test";
const signingSecret = "moments-local-signing-secret";
const approvedJpeg = readFileSync(path.join(root, "public/images/cinnamon-rolls.jpg"));
const approvedThumb = readFileSync(path.join(root, "public/images/croissants.jpg"));
const token = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-AbCdEfGh";

function canonical(value) {
  if (value === null || value === undefined) return "null";
  if (typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") return Number.isFinite(value) ? JSON.stringify(value) : "null";
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (typeof value === "object") {
    const record = value;
    const keys = Object.keys(record).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonical(record[key])}`).join(",")}}`;
  }
  return "null";
}

function verifySignature(req, bodyText) {
  const timestamp = req.headers["x-storefront-timestamp"];
  const nonce = req.headers["x-storefront-nonce"];
  const signature = req.headers["x-storefront-signature"];
  if (req.headers["x-storefront-key"] !== keyPrefix || typeof timestamp !== "string" || typeof nonce !== "string" || typeof signature !== "string") {
    return false;
  }
  const parsedBody = bodyText.length ? JSON.parse(bodyText) : null;
  const canonicalBody =
    parsedBody && typeof parsedBody === "object" && !Array.isArray(parsedBody) && Object.keys(parsedBody).length === 0
      ? null
      : parsedBody;
  const bodyHash = createHash("sha256").update(canonical(canonicalBody), "utf8").digest("hex");
  const payload = [req.method, req.url, timestamp, nonce, bodyHash].join("\n");
  const expected = createHmac("sha256", signingSecret).update(payload, "utf8").digest("hex");
  return expected === signature;
}

const eventSummary = () => ({
  slug: "alpha-gala",
  name: "Alpha Gala",
  celebrantOrOrganizer: "Vincent",
  categoryLabel: "Birthday",
  eventDate: "2027-01-03",
  startTime: "18:00",
  endTime: "22:00",
  description: "An evening of food, family and celebration.",
  uploadAvailable: true,
  approvedMediaCount: 2,
  coverReference: "MOM-A1A1A1A1A1",
  coverContentType: "image/jpeg",
  coverWidth: 80,
  coverHeight: 60,
});

const placements = {
  dedicated: {
    placementId: "p-dedicated",
    placementType: "dedicated_page",
    name: "Events page",
    placementVersion: 1,
    publicConfig: { path: "/events", title: "Events at D Sams", description: "Published celebrations and approved guest galleries." },
    app: { appKey: "bomi.moments", name: "BOMI Moments", version: "1.0.0", iconAsset: null, contractVersion: "v1" },
  },
  section: {
    placementId: "p-section",
    placementType: "page_section",
    name: "Home moments",
    placementVersion: 1,
    publicConfig: { heading: "Recent Moments", description: "A glimpse of recent celebrations." },
    app: { appKey: "bomi.moments", name: "BOMI Moments", version: "1.0.0", iconAsset: null, contractVersion: "v1" },
  },
  embedded: {
    placementId: "p-embedded",
    placementType: "embedded_component",
    name: "Embedded moments",
    placementVersion: 1,
    publicConfig: { heading: "Guest galleries" },
    app: { appKey: "bomi.moments", name: "BOMI Moments", version: "1.0.0", iconAsset: null, contractVersion: "v1" },
  },
  nav: {
    placementId: "p-nav",
    placementType: "navigation_item",
    name: "Events nav",
    placementVersion: 1,
    publicConfig: { label: "Events", href: "/events", position: 15 },
    app: { appKey: "bomi.moments", name: "BOMI Moments", version: "1.0.0", iconAsset: null, contractVersion: "v1" },
  },
};

const state = {
  deploymentMode: "full",
  momentsMode: "ready",
  hits: [],
  signaturesValid: true,
  lastUploadLinkSigned: false,
};

function deploymentPayload() {
  if (state.deploymentMode === "malformed") return { contractVersion: "v2" };
  const list =
    state.deploymentMode === "full"
      ? [placements.dedicated, placements.section, placements.embedded, placements.nav]
      : state.deploymentMode === "section-only"
        ? [placements.section]
        : [];
  return {
    contractVersion: "v1",
    generatedAt: "2027-01-02T00:00:00.000Z",
    channel: {
      id: "channel-local",
      channelType: "storefront",
      adapterCode: "dsams_nextjs",
      name: "D Sams",
      storefrontId: "storefront-local",
      slug: "d-sams",
    },
    placements: list,
  };
}

const mock = createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const bodyText = Buffer.concat(chunks).toString("utf8");
    state.hits.push({ method: req.method, url: req.url });
    if (!verifySignature(req, bodyText)) state.signaturesValid = false;
    const send = (status, body, contentType = "application/json") => {
      res.writeHead(status, { "content-type": contentType, "cache-control": "no-store" });
      res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
    };
    if (req.url === "/api/v1/storefront/apps/deployments") {
      return send(200, deploymentPayload());
    }
    if (req.url === "/api/v1/storefront/moments/events") {
      if (state.momentsMode === "auth") return send(401, { code: "storefront_unauthorized", message: "Unauthorized" });
      if (state.momentsMode === "unavailable") return send(503, { code: "internal_error", message: "Unavailable" });
      if (state.momentsMode === "network-error") return req.socket.destroy();
      if (state.momentsMode === "malformed") return send(200, { contractVersion: "v1", events: [{ ...eventSummary(), tenantId: "secret-tenant" }] });
      if (state.momentsMode === "empty" || state.momentsMode === "detail-404") return send(200, { contractVersion: "v1", events: [] });
      return send(200, { contractVersion: "v1", events: [eventSummary()] });
    }
    if (req.url === "/api/v1/storefront/moments/events/alpha-gala") {
      if (state.momentsMode === "auth") return send(401, { code: "storefront_unauthorized" });
      if (state.momentsMode === "unavailable") return send(503, { code: "internal_error" });
      if (state.momentsMode === "network-error") return req.socket.destroy();
      if (state.momentsMode === "detail-404") return send(404, { code: "event_not_found" });
      if (state.momentsMode === "malformed") return send(200, { contractVersion: "v1", event: eventSummary(), media: [{ reference: "MOM-A1A1A1A1A1", objectKey: "secret/private/key.jpg" }] });
      return send(200, {
        contractVersion: "v1",
        event: eventSummary(),
        media: [
          {
            reference: "MOM-A1A1A1A1A1",
            contentType: "image/jpeg",
            width: 80,
            height: 60,
            byteSize: approvedJpeg.length,
            uploadedAt: "2027-01-03T19:00:00.000Z",
            hasThumbnail: true,
          },
          {
            reference: "MOM-B2B2B2B2B2",
            contentType: "image/jpeg",
            width: 40,
            height: 30,
            byteSize: approvedThumb.length,
            uploadedAt: "2027-01-03T19:05:00.000Z",
            hasThumbnail: true,
          },
        ],
      });
    }
    if (req.url?.startsWith("/api/v1/storefront/moments/events/alpha-gala/media/")) {
      if (state.momentsMode === "auth") return send(401, { code: "storefront_unauthorized" });
      if (state.momentsMode === "unavailable") return send(503, { code: "internal_error" });
      if (state.momentsMode === "network-error") return req.socket.destroy();
      const url = new URL(req.url, "https://mock.local");
      const reference = url.pathname.split("/")[8];
      const derivative = url.searchParams.get("derivative");
      if (reference !== "MOM-A1A1A1A1A1" && reference !== "MOM-B2B2B2B2B2") return send(404, { code: "media_not_found" });
      const bytes = derivative === "original" ? approvedJpeg : approvedThumb;
      return send(200, bytes, "image/jpeg");
    }
    if (req.url === "/api/v1/storefront/moments/events/alpha-gala/upload-link" && req.method === "POST") {
      if (state.momentsMode === "auth") return send(401, { code: "storefront_unauthorized" });
      if (state.momentsMode === "unavailable") return send(503, { code: "internal_error" });
      if (state.momentsMode === "network-error") return req.socket.destroy();
      if (state.momentsMode === "upload-closed") return send(409, { code: "upload_closed", message: "Photo uploads are closed for this event." });
      if (state.momentsMode === "malformed") {
        return send(201, {
          token,
          path: `/moments/upload/${token}`,
          url: `https://bomi.example.test/moments/upload/${token}`,
          qrSvg: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
          expiresAt: "2027-01-03T21:00:00.000Z",
          eventSlug: "alpha-gala",
        });
      }
      state.lastUploadLinkSigned = verifySignature(req, bodyText);
      return send(201, {
        token,
        path: `/moments/upload/${token}`,
        url: `https://bomi.example.test/moments/upload/${token}`,
        qrSvg: '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>',
        expiresAt: "2027-01-03T21:00:00.000Z",
        eventSlug: "alpha-gala",
      });
    }
    return send(404, { code: "not_found" });
  });
});

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address ? address.port : 0;
      probe.close(() => resolve(port));
    });
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
}

async function waitForServer(url) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.status < 500) return;
    } catch {
      /* keep waiting */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`D Sams server did not become ready at ${url}`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let nextProcess;
let failures = 0;
async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

try {
  await new Promise((resolve) => mock.listen(0, "127.0.0.1", resolve));
  const mockPort = mock.address().port;
  const nextPort = await freePort();
  const base = `http://127.0.0.1:${nextPort}`;
  nextProcess = spawn(
    process.execPath,
    [path.join(root, "node_modules/next/dist/bin/next"), "start", "-p", String(nextPort)],
    {
      cwd: root,
      stdio: ["ignore", "ignore", "ignore"],
      env: {
        ...process.env,
        NODE_ENV: "production",
        BOMI_API_URL: `http://127.0.0.1:${mockPort}`,
        BOMI_STOREFRONT_KEY_PREFIX: keyPrefix,
        BOMI_STOREFRONT_SIGNING_SECRET: signingSecret,
        NEXT_PUBLIC_SITE_URL: base,
        NEXT_PUBLIC_SITE_INDEXABLE: "false",
      },
    },
  );
  await waitForServer(`${base}/`);
  await sleep(250);

  await check("full deployment renders home section, navigation and published events", async () => {
    const response = await fetch(`${base}/`);
    const html = await response.text();
    assert(response.status === 200, `home status ${response.status}`);
    assert(html.includes("Alpha Gala"), "home should include the event card");
    assert(html.includes('data-bomi-placement="p-section"'), "home should render published page_section");
    assert(html.includes('data-bomi-placement="p-embedded"'), "home should render published embedded_component");
    assert(html.includes('href="/events"'), "header should include published navigation placement");
    assert(!html.includes("secret-tenant") && !html.includes("objectKey"), "home must not leak internal fields");
  });

  await check("dedicated events page and event detail render approved gallery only", async () => {
    const list = await fetch(`${base}/events`);
    const listHtml = await list.text();
    assert(list.status === 200, `events page status ${list.status}`);
    assert(listHtml.includes("Events at D Sams"), "events page title from placement config");
    assert(listHtml.includes("Alpha Gala"), "events page should show event card");
    assert(listHtml.includes('/api/apps/moments/events/alpha-gala/media/MOM-A1A1A1A1A1?derivative=thumbnail'), "cover uses D Sams BFF media route");

    const detail = await fetch(`${base}/events/alpha-gala`);
    const detailHtml = await detail.text();
    assert(detail.status === 200, `detail page status ${detail.status}`);
    assert(detailHtml.includes("Celebrating with"), "detail shows celebrant");
    assert(detailHtml.includes("Get upload QR code"), "detail shows guest upload entry");
    assert(detailHtml.includes("MOM-A1A1A1A1A1") && detailHtml.includes("MOM-B2B2B2B2B2"), "approved media appears");
    assert(!detailHtml.includes("MOM-C3C3C3C3C3"), "pending/rejected media must not appear");
    assert(!detailHtml.includes("secret-tenant") && !detailHtml.includes("objectKey") && !detailHtml.includes("tenant/"), "detail must not leak internals");

    const missing = await fetch(`${base}/events/unknown-event`);
    assert(missing.status === 404, `unknown event status ${missing.status}`);
    const extra = await fetch(`${base}/events/alpha-gala/extra`);
    assert(extra.status === 404, `nested event path status ${extra.status}`);
  });

  await check("D Sams BFF returns normalized events/media and proxies private images with no-store", async () => {
    const events = await fetch(`${base}/api/apps/moments/events`);
    assert(events.status === 200, `BFF events status ${events.status}`);
    assert(events.headers.get("cache-control")?.includes("no-store"), "events must not be cached publicly");
    const eventsJson = await events.json();
    assert(eventsJson.events.length === 1 && eventsJson.events[0].slug === "alpha-gala", "normalized event");
    assert(!JSON.stringify(eventsJson).includes("secret-tenant"), "no internal fields");

    const detail = await fetch(`${base}/api/apps/moments/events/alpha-gala`);
    assert(detail.status === 200, `BFF detail status ${detail.status}`);
    const detailJson = await detail.json();
    assert(detailJson.media.length === 2, "only approved media returned");

    const media = await fetch(`${base}/api/apps/moments/events/alpha-gala/media/MOM-A1A1A1A1A1?derivative=thumbnail`);
    assert(media.status === 200, `BFF media status ${media.status}`);
    assert(media.headers.get("content-type")?.includes("image/jpeg"), "media content-type");
    assert(media.headers.get("cache-control")?.includes("no-store"), "media no-store");
    assert(media.headers.get("x-content-type-options") === "nosniff", "media nosniff");
    assert(Buffer.from(await media.arrayBuffer()).equals(approvedThumb), "thumbnail bytes proxied");

    const original = await fetch(`${base}/api/apps/moments/events/alpha-gala/media/MOM-A1A1A1A1A1?derivative=original`);
    assert(original.status === 200 && Buffer.from(await original.arrayBuffer()).equals(approvedJpeg), "original bytes proxied");

    const pending = await fetch(`${base}/api/apps/moments/events/alpha-gala/media/MOM-C3C3C3C3C3?derivative=thumbnail`);
    assert(pending.status === 404, `unapproved media status ${pending.status}`);
    const badReference = await fetch(`${base}/api/apps/moments/events/alpha-gala/media/not-a-reference?derivative=thumbnail`);
    assert(badReference.status === 404, `invalid reference status ${badReference.status}`);
  });

  await check("D Sams BFF mints event-specific signed upload link and QR for the party", async () => {
    state.momentsMode = "ready";
    const response = await fetch(`${base}/api/apps/moments/events/alpha-gala/upload-link`, {
      method: "POST",
      headers: { accept: "application/json" },
    });
    assert(response.status === 201, `upload link status ${response.status}`);
    assert(response.headers.get("cache-control")?.includes("no-store"), "upload link no-store");
    const body = await response.json();
    assert(body.url === `https://bomi.example.test/moments/upload/${token}`, "BOMI guest upload URL");
    assert(body.qrSvg.trimStart().startsWith("<svg"), "QR SVG returned");
    assert(body.eventSlug === "alpha-gala", "event scoped link");
    assert(state.signaturesValid, "all mock BOMI requests must carry valid signatures");
    assert(state.lastUploadLinkSigned, "upload-link POST must be signed");
  });

  await check("published placement controls visibility: section-only hides dedicated page", async () => {
    state.deploymentMode = "section-only";
    const home = await fetch(`${base}/`);
    const html = await home.text();
    assert(home.status === 200 && html.includes("Alpha Gala"), "home section still visible");
    assert(!html.includes('href="/events"'), "navigation must not appear without published navigation item");
    const eventsPage = await fetch(`${base}/events`);
    assert(eventsPage.status === 404, `dedicated page should be hidden, got ${eventsPage.status}`);
  });

  await check("no published placement or malformed deployment fails closed", async () => {
    for (const mode of ["none", "malformed"]) {
      state.deploymentMode = mode;
      const home = await fetch(`${base}/`);
      const html = await home.text();
      assert(home.status === 200, `home status ${home.status}`);
      assert(!html.includes("Alpha Gala") && !html.includes("data-bomi-placement"), `${mode}: home must not render moments`);
      const eventsPage = await fetch(`${base}/events`);
      assert(eventsPage.status === 404, `${mode}: events page should be 404, got ${eventsPage.status}`);
      const eventsApi = await fetch(`${base}/api/apps/moments/events`);
      assert(eventsApi.status === 404, `${mode}: events BFF should be 404, got ${eventsApi.status}`);
      const apiJson = await eventsApi.json();
      assert(apiJson.code === "moments_not_published", `${mode}: code`);
      const media = await fetch(`${base}/api/apps/moments/events/alpha-gala/media/MOM-A1A1A1A1A1`);
      assert(media.status === 404, `${mode}: media BFF gate`);
      const uploadLink = await fetch(`${base}/api/apps/moments/events/alpha-gala/upload-link`, { method: "POST" });
      assert(uploadLink.status === 404, `${mode}: upload link gate`);
    }
  });

  await check("BOMI authentication failures, downtime and timeouts degrade safely", async () => {
    state.deploymentMode = "full";
    for (const mode of ["auth", "unavailable", "network-error"]) {
      state.momentsMode = mode;
      const page = await fetch(`${base}/events/alpha-gala`);
      const html = await page.text();
      assert(page.status === 200, `${mode}: detail page status ${page.status}`);
      assert(html.includes("Moments are temporarily unavailable"), `${mode}: graceful detail state`);
      assert(!html.includes("secret-tenant"), `${mode}: no leak`);

      const eventsApi = await fetch(`${base}/api/apps/moments/events`);
      assert(eventsApi.status === 503, `${mode}: events BFF status ${eventsApi.status}`);
      assert((await eventsApi.json()).code === "moments_unavailable", `${mode}: events code`);
      const media = await fetch(`${base}/api/apps/moments/events/alpha-gala/media/MOM-A1A1A1A1A1`);
      assert(media.status === 503, `${mode}: media BFF status ${media.status}`);
      const link = await fetch(`${base}/api/apps/moments/events/alpha-gala/upload-link`, { method: "POST" });
      assert(link.status === 503, `${mode}: upload link BFF status ${link.status}`);
    }
  });

  await check("malformed BOMI responses fail closed and never render", async () => {
    state.deploymentMode = "full";
    state.momentsMode = "malformed";
    const eventsApi = await fetch(`${base}/api/apps/moments/events`);
    assert(eventsApi.status === 502, `events malformed status ${eventsApi.status}`);
    assert((await eventsApi.json()).code === "moments_invalid_response", "events malformed code");
    const detail = await fetch(`${base}/events/alpha-gala`);
    const html = await detail.text();
    assert(detail.status === 200 && html.includes("Moments are temporarily unavailable"), "detail graceful invalid response");
    assert(!html.includes("secret-tenant"), "malformed internal field not rendered");
    const link = await fetch(`${base}/api/apps/moments/events/alpha-gala/upload-link`, { method: "POST" });
    assert(link.status === 502, `malformed upload link status ${link.status}`);
  });

  await check("empty list, unavailable event and closed uploads have explicit states", async () => {
    state.momentsMode = "empty";
    const eventsPage = await fetch(`${base}/events`);
    const html = await eventsPage.text();
    assert(eventsPage.status === 200 && html.includes("Nothing to show just yet"), "empty events state");

    state.momentsMode = "detail-404";
    const detail = await fetch(`${base}/events/alpha-gala`);
    assert(detail.status === 404, `unavailable/not public event status ${detail.status}`);

    state.momentsMode = "upload-closed";
    const link = await fetch(`${base}/api/apps/moments/events/alpha-gala/upload-link`, { method: "POST" });
    assert(link.status === 409, `closed upload status ${link.status}`);
    assert((await link.json()).code === "upload_closed", "closed upload code");
  });

  await check("responsive mobile, tablet and desktop pages render and QR interaction works", async () => {
    state.deploymentMode = "full";
    state.momentsMode = "ready";
    const browser = await chromium.launch({ channel: "chrome", headless: true });
    try {
      for (const viewport of [
        { name: "mobile", width: 390, height: 844 },
        { name: "tablet", width: 820, height: 1180 },
        { name: "desktop", width: 1440, height: 900 },
      ]) {
        const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
        const pageErrors = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));

        await page.goto(`${base}/events`, { waitUntil: "networkidle" });
        const listOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        );
        assert(!listOverflow, `${viewport.name}: events page has horizontal overflow`);
        await page.getByRole("heading", { level: 1, name: "Events at D Sams" }).waitFor();
        await page.getByRole("heading", { name: "Alpha Gala" }).first().waitFor();
        assert((await page.locator('a[href="/events/alpha-gala"]').count()) >= 1, `${viewport.name}: event card link`);

        await page.goto(`${base}/events/alpha-gala`, { waitUntil: "networkidle" });
        const detailOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        );
        assert(!detailOverflow, `${viewport.name}: detail page has horizontal overflow`);
        await page.getByRole("heading", { level: 1, name: "Alpha Gala" }).waitFor();
        const galleryImages = page.locator('img[alt^="Approved guest photo"]');
        assert((await galleryImages.count()) === 2, `${viewport.name}: two approved gallery images`);
        for (let index = 0; index < 2; index += 1) {
          await galleryImages.nth(index).scrollIntoViewIfNeeded();
          await galleryImages.nth(index).evaluate(
            (image) =>
              new Promise((resolve, reject) => {
                if (image.complete && image.naturalWidth > 0) return resolve();
                const timer = setTimeout(() => reject(new Error("image load timeout")), 4000);
                image.addEventListener("load", () => {
                  clearTimeout(timer);
                  resolve();
                });
                image.addEventListener("error", () => {
                  clearTimeout(timer);
                  reject(new Error("image load error"));
                });
              }),
          );
        }
        await page.getByRole("button", { name: "Get upload QR code" }).click();
        const qr = page.locator('img[alt^="QR code to upload photos"]');
        await qr.waitFor({ state: "visible" });
        const qrLoaded = await qr.evaluate((image) => image.complete && image.naturalWidth > 0);
        assert(qrLoaded, `${viewport.name}: QR image rendered`);
        const uploadHref = await page.getByRole("link", { name: "Open upload page" }).getAttribute("href");
        assert(
          uploadHref === `https://bomi.example.test/moments/upload/${token}`,
          `${viewport.name}: upload link points at BOMI guest upload route`,
        );
        assert(pageErrors.length === 0, `${viewport.name}: page errors: ${pageErrors.join("; ")}`);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });

  await check("all signed BOMI requests used valid HMAC signatures", async () => {
    assert(state.signaturesValid, "mock BOMI observed an invalid signature");
    assert(state.hits.some((hit) => hit.url === "/api/v1/storefront/apps/deployments"), "deployment was fetched");
    assert(state.hits.some((hit) => hit.url?.endsWith("/upload-link")), "upload link was fetched");
  });
} catch (error) {
  console.error(error);
  failures += 1;
} finally {
  if (nextProcess) {
    nextProcess.kill("SIGTERM");
    await sleep(300);
    if (!nextProcess.killed) nextProcess.kill("SIGKILL");
  }
  await new Promise((resolve) => mock.close(resolve));
}

if (failures > 0) {
  console.error(`\n${failures} Moments BFF integration check(s) failed.`);
  process.exit(1);
}
console.log("\nAll Moments BFF integration checks passed.");
