import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAppDeployment } from "./deployments.ts";
import {
  approvedPlacementsOfType,
  buildPlacementNavItems,
  isApprovedAppPlacement,
} from "../../lib/app-placement-contract.ts";

const validPlacement = (overrides = {}) => ({
  placementId: "p-1",
  placementType: "navigation_item",
  name: "Events navigation",
  placementVersion: 1,
  publicConfig: { label: "Events", href: "/events", position: 20 },
  app: {
    appKey: "bomi.moments",
    name: "BOMI Moments",
    version: "1.0.0",
    iconAsset: null,
    contractVersion: "v1",
  },
  ...overrides,
});

const validDeployment = (placements = [validPlacement()]) => ({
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

test("normalizes approved deployment contract and ignores malformed placements", () => {
  const normalized = normalizeAppDeployment(
    validDeployment([
      validPlacement(),
      validPlacement({ placementId: "bad", placementType: "unknown_type" }),
      validPlacement({ placementId: "bad2", placementVersion: 0 }),
      validPlacement({ placementId: "bad3", publicConfig: "not-an-object" }),
      validPlacement({ placementId: "bad4", app: { appKey: "" } }),
    ]),
  );
  assert.ok(normalized);
  assert.equal(normalized.contractVersion, "v1");
  assert.equal(normalized.channel.adapterCode, "dsams_nextjs");
  assert.deepEqual(
    normalized.placements.map((placement) => placement.placementId),
    ["p-1"],
  );
  assert.equal(normalizeAppDeployment({ ...validDeployment(), contractVersion: "v2" }), null);
  assert.equal(normalizeAppDeployment({ ...validDeployment(), channel: null }), null);
  assert.equal(normalizeAppDeployment(null), null);
});

test("navigation visibility follows published approved navigation placements only", () => {
  const deployment = normalizeAppDeployment(
    validDeployment([
      validPlacement({
        placementId: "nav-late",
        publicConfig: { label: "Gallery", href: "/events/gallery", position: 50 },
      }),
      validPlacement({
        placementId: "nav-early",
        publicConfig: { label: "Events", href: "/events", position: 10 },
      }),
      validPlacement({
        placementId: "nav-unsafe",
        publicConfig: { label: "Unsafe", href: "https://evil.example", position: 1 },
      }),
      validPlacement({
        placementId: "page",
        placementType: "dedicated_page",
        publicConfig: { path: "/events", title: "Events" },
      }),
      validPlacement({
        placementId: "unknown-app",
        app: {
          appKey: "unknown.app",
          name: "Unknown",
          version: "1.0.0",
          iconAsset: null,
          contractVersion: "v1",
        },
      }),
    ]),
  );
  assert.deepEqual(buildPlacementNavItems(deployment), [
    { href: "/events", label: "Events" },
    { href: "/events/gallery", label: "Gallery" },
  ]);
  assert.deepEqual(buildPlacementNavItems(null), []);
  assert.equal(approvedPlacementsOfType(deployment, "dedicated_page").length, 1);
  assert.equal(approvedPlacementsOfType(deployment, "contextual_action").length, 0);
  assert.equal(isApprovedAppPlacement("bomi.moments", "navigation_item", "v1"), true);
  assert.equal(isApprovedAppPlacement("bomi.moments", "navigation_item", "v2"), false);
  assert.equal(isApprovedAppPlacement("unknown.app", "navigation_item", "v1"), false);
});
