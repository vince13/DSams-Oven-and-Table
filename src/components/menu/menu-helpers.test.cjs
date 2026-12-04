const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const assert = require("node:assert/strict");
const { test, after } = require("node:test");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalTsLoader = require.extensions[".ts"];

Module._resolveFilename = function (request, ...args) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, "src", request.slice(2)) : request,
    ...args,
  );
};

require.extensions[".ts"] = function (module, filename) {
  const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(output.outputText, filename);
};

after(() => {
  Module._resolveFilename = originalResolve;
  require.extensions[".ts"] = originalTsLoader;
});

const { productCategories } = require("../../data/categories.ts");
const { demoProducts } = require("../../data/products.ts");
const { formatPrice } = require("../../lib/format.ts");
const { productPriceRange } = require("../product/product-options.ts");
const {
  buildMenuData,
  buildTvBoards,
  formatMenuPrice,
  resolveMenuStatus,
  toMenuEntry,
} = require("./menu-helpers.ts");

test("buildMenuData omits empty categories, preserves sortOrder, and includes every non-empty product", () => {
  const { sections, chapters, totalItems } = buildMenuData(demoProducts, productCategories);

  assert.equal(totalItems, demoProducts.length);
  assert.ok(chapters.length >= 3);

  // Category `lunch` currently has zero products and must not create a blank heading.
  assert.equal(sections.some((section) => section.category.id === "lunch"), false);

  // Sections preserve ProductCategory.sortOrder monotonically.
  for (let index = 1; index < sections.length; index++) {
    assert.ok(sections[index].category.sortOrder >= sections[index - 1].category.sortOrder);
  }
});

test("menu item prices match productPriceRange and formatPrice across the catalogue", () => {
  const { sections } = buildMenuData(demoProducts, productCategories);
  const allEntries = sections.flatMap((section) => section.items);

  for (const entry of allEntries) {
    const range = productPriceRange(entry.product);
    if (entry.product.enquiryOnly) {
      assert.equal(entry.price.label, `From ${formatPrice(range.minimum)}`);
      assert.match(entry.price.qualifier ?? "", /consultation/i);
    } else if (range.minimum === range.maximum) {
      assert.equal(entry.price.label, formatPrice(range.minimum));
    } else {
      assert.equal(entry.price.label, `${formatPrice(range.minimum)} – ${formatPrice(range.maximum)}`);
    }
  }
});

test("visibility rules label available, limited, pre-order, consultation, and sold-out products correctly", () => {
  const baseProduct = demoProducts[0];

  const available = resolveMenuStatus({ ...baseProduct, availability: "available", enquiryOnly: false });
  assert.equal(available.statusBadge, null);

  const limited = resolveMenuStatus({ ...baseProduct, availability: "limited", enquiryOnly: false });
  assert.equal(limited.statusBadge?.text, "Limited availability");

  const preOrder = resolveMenuStatus({ ...baseProduct, availability: "pre-order", enquiryOnly: false });
  assert.equal(preOrder.statusBadge?.text, "Pre-order");

  const enquiryPreOrder = resolveMenuStatus({ ...baseProduct, availability: "pre-order", enquiryOnly: true });
  assert.equal(enquiryPreOrder.statusBadge?.text, "Consultation required");
  assert.equal(enquiryPreOrder.secondaryStatus, "Pre-order");

  const soldOut = resolveMenuStatus({ ...baseProduct, availability: "sold-out", enquiryOnly: false });
  assert.equal(soldOut.statusBadge?.text, "Currently unavailable");
});

test("toMenuEntry and formatMenuPrice handle missing descriptions, variations, or zero consultation prices gracefully", () => {
  const minimal = {
    ...demoProducts[1],
    shortDescription: "",
    description: "",
    variations: undefined,
    servingNote: undefined,
    availabilityNote: undefined,
    enquiryOnly: true,
    price: 0,
  };

  const entry = toMenuEntry(minimal);
  assert.equal(entry.summary, null);
  assert.equal(entry.variationSummary, null);
  assert.equal(formatMenuPrice(minimal).label, "By consultation");
});

test("buildTvBoards packs all menu items into non-empty landscape boards without dropping products", () => {
  const { sections, totalItems } = buildMenuData(demoProducts, productCategories);
  const boards = buildTvBoards(sections);

  assert.ok(boards.length >= 2);
  let packedCount = 0;
  const ids = new Set();
  for (const board of boards) {
    assert.ok(board.id && board.id.startsWith("tv-"));
    assert.ok(!ids.has(board.id), `Duplicate board id: ${board.id}`);
    ids.add(board.id);
    assert.ok(board.columns.length >= 1 && board.columns.length <= 3);
    assert.ok(board.title.length > 0);
    packedCount += board.itemCount;
  }
  assert.equal(packedCount, totalItems);
});

test("buildTvBoards redistributes large and extra-large font presets across additional screens without dropping items", () => {
  const { sections, totalItems } = buildMenuData(demoProducts, productCategories);
  const compact = buildTvBoards(sections, 1.0);
  const large = buildTvBoards(sections, 1.22);
  const extraLarge = buildTvBoards(sections, 1.36);

  assert.ok(large.length > compact.length, "Large typography should distribute items across more boards");
  assert.ok(extraLarge.length >= large.length, "Extra Large typography should preserve or increase distribution");

  for (const [label, boards] of [
    ["large", large],
    ["extraLarge", extraLarge],
  ]) {
    const count = boards.reduce((sum, board) => sum + board.itemCount, 0);
    assert.equal(count, totalItems, `${label} preset must include all ${totalItems} products`);
    const uniqueIds = new Set(boards.map((board) => board.id));
    assert.equal(uniqueIds.size, boards.length, `${label} board IDs must stay unique`);
  }
});
