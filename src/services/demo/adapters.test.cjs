// Run from the project root: node --test src/services/demo/adapters.test.cjs
// Compile only loaded TS files using the project's existing TypeScript dependency.
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const { test, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalTsLoader = require.extensions[".ts"];
Module._resolveFilename = function (request, ...args) {
  return originalResolve.call(this, request.startsWith("@/") ? path.join(root, "src", request.slice(2)) : request, ...args);
};
require.extensions[".ts"] = function (module, filename) {
  const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  module._compile(output.outputText, filename);
};

const { demoProducts } = require("../../data/products.ts");
const { demoBusinessInfo } = require("../../data/business.ts");
const { createCartItem, defaultSelections, rebuildCartItems, clampQuantity } = require("../../lib/cart-helpers.ts");
const { createDemoCartService } = require("./cart.ts");
const { demoOrderService } = require("./orders.ts");
const { demoEnquiryService } = require("./enquiries.ts");
const { demoMenuService } = require("./menu.ts");
const { demoProductCatalogue } = require("./catalogue.ts");
const { demoCareersService } = require("./careers.ts");
const { demoBusinessInfoService } = require("./business-info.ts");
const { createDemoReference, createShortDemoReference, demoExpiryIso, isExpiredRecord } = require("./storage.ts");
const { serverServices } = require("../server.ts");
const { clientServices } = require("../client.ts");
const { absoluteUrl, productionSiteUrl, resolveSiteEnvironment, siteConfig } = require("../../lib/site.ts");
const { businessSchema, productSchema } = require("../../lib/structured-data.ts");
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
let values;
let storage;
let blockedReads;
let blockedWrites;
beforeEach(() => {
  values = new Map();
  blockedReads = false;
  blockedWrites = false;
  storage = {
    getItem(key) { if (blockedReads) throw new Error("SecurityError"); return values.get(key) ?? null; },
    setItem(key, value) { if (blockedWrites) throw new Error("QuotaExceededError"); values.set(key, String(value)); },
  };
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: storage } });
});
after(() => {
  if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
  else delete globalThis.window;
  Module._resolveFilename = originalResolve;
  if (originalTsLoader) require.extensions[".ts"] = originalTsLoader;
  else delete require.extensions[".ts"];
});

test("catalogue boolean filters honor both true and false, including combined filters", async () => {
  for (const key of ["featured", "bestseller"]) {
    for (const value of [true, false]) {
      const products = await demoProductCatalogue.listProducts({ [key]: value });
      assert.deepEqual(products.map((product) => product.id), demoProducts.filter((product) => Boolean(product[key]) === value).map((product) => product.id));
    }
  }
  const products = await demoProductCatalogue.listProducts({ kind: "bread", featured: false, bestseller: false });
  assert.deepEqual(products.map((product) => product.id), demoProducts.filter((product) => product.kind === "bread" && !product.featured && !product.bestseller).map((product) => product.id));
});

test("catalogue service results cannot mutate nested demo records", async () => {
  const products = await demoProductCatalogue.listProducts();
  const original = structuredClone(demoProducts[0]);
  products[0].image.alt = "Changed";
  products[0].variations[0].options[0].priceDelta = -1;
  assert.deepEqual(await demoProductCatalogue.getProductBySlug(original.slug), original);
  const categories = await demoProductCatalogue.listCategories();
  const name = categories[0].name;
  categories[0].name = "Changed";
  assert.equal((await demoProductCatalogue.listCategories())[0].name, name);
});

const product = () => demoProducts.find((item) => item.variations?.length && !item.enquiryOnly && item.availability === "available");
const line = (quantity = 1) => createCartItem(product(), defaultSelections(product()), quantity);
const customer = () => ({ name: "Demo Guest", phone: "00000000000", email: "guest@example.test" });
const cart = (items = [line()]) => ({ id: "legacy-cart", items, currency: "NGN", updatedAt: new Date().toISOString() });
const orderInput = (overrides = {}) => ({ customer: customer(), fulfilment: "collection", preferredTime: "As soon as possible (sample timing only)", items: [line()], ...overrides });
const enquiryInput = (overrides = {}) => ({ type: "general", customer: customer(), message: "A fictitious question about the sample menu.", ...overrides });

test("cart loads the complete typed legacy-key cart and rebuilds tampered prices and labels", async () => {
  const expected = line(99);
  const forged = { ...expected, lineId: "forged", name: "Fake", slug: "fake", image: { src: "https://invalid.test" }, unitPrice: 1, quantity: 1000, currency: "USD", selectedVariations: expected.selectedVariations.map((selection) => ({ ...selection, priceDelta: -90000000, optionName: "Fake" })) };
  values.set("dsams-demo-cart-items", JSON.stringify([forged, null, { productId: "unknown" }]));
  values.set("dsams-demo-cart-id", "legacy-cart");
  values.set("dsams-demo-cart-updated-at", "not a date");
  const restored = await createDemoCartService().loadCart();
  assert.deepEqual(restored, { id: "legacy-cart", items: [expected], currency: "NGN", updatedAt: new Date(0).toISOString() });
});

test("corrupt JSON and non-array cart payloads recover without crashing", async () => {
  for (const payload of ["{", "null", "{}", '"text"']) {
    values.set("dsams-demo-cart-items", payload);
    assert.deepEqual((await createDemoCartService().loadCart()).items, []);
  }
});

test("blocked localStorage getter keeps the cart usable in memory with an actionable warning", async () => {
  Object.defineProperty(window, "localStorage", { get() { throw new Error("SecurityError"); } });
  const service = createDemoCartService();
  assert.deepEqual((await service.loadCart()).items, []);
  assert.match(service.getPersistenceWarning(), /Enable browser storage/);
  const current = cart();
  await assert.rejects(service.persistCart(current), /available in this tab/);
  assert.deepEqual(await service.loadCart(), current);
});

test("failed writes preserve the latest in-memory cart; a successful retry clears the warning", async () => {
  const service = createDemoCartService();
  await service.loadCart();
  blockedWrites = true;
  const current = cart([line(3)]);
  await assert.rejects(service.persistCart(current), /could not be saved/);
  const loaded = await service.loadCart();
  assert.deepEqual(loaded, current);
  loaded.items[0].quantity = 1;
  assert.equal((await service.loadCart()).items[0].quantity, 3);
  blockedWrites = false;
  await service.persistCart(current);
  assert.equal(service.getPersistenceWarning(), null);
  assert.deepEqual(await createDemoCartService().loadCart(), current);
  assert.equal(values.get("dsams-demo-cart-id"), current.id);
  assert.equal(values.get("dsams-demo-cart-updated-at"), current.updatedAt);
});

test("blocked reads do not crash cart loading and do not hide the warning", async () => {
  blockedReads = true;
  const service = createDemoCartService();
  assert.deepEqual((await service.loadCart()).items, []);
  assert.match(service.getPersistenceWarning(), /Reloading or closing/);
});

test("SSR cart load does not touch browser storage or contaminate a later browser load", async () => {
  const browser = window;
  delete globalThis.window;
  const service = createDemoCartService();
  assert.deepEqual((await service.loadCart()).items, []);
  globalThis.window = browser;
  values.set("dsams-demo-cart-items", JSON.stringify([line()]));
  assert.deepEqual((await service.loadCart()).items, [line()]);
});

test("quantity normalization clamps 1..99, truncates fractions, and rejects non-finite/non-numeric values", () => {
  for (const [input, expected] of [[-4, 1], [0, 1], [1.9, 1], [1000, 99]]) assert.equal(clampQuantity(input), expected);
  for (const input of [NaN, Infinity, -Infinity, "2", null, undefined]) assert.throws(() => clampQuantity(input));
});

test("duplicate canonical lines merge without exceeding 99", () => {
  assert.deepEqual(rebuildCartItems([line(60), line(60)], demoProducts, true), [line(99)]);
});

test("unknown, missing, duplicate and mismatched required options cannot be ordered", async () => {
  const valid = line();
  const invalidOptions = [[], null, [{ variationId: "unknown", optionId: "unknown" }], [...valid.selectedVariations, valid.selectedVariations[0]], valid.selectedVariations.map((item, index) => index ? item : { ...item, optionId: "unknown" })];
  for (const selectedVariations of invalidOptions) {
    const invalid = { ...valid, selectedVariations };
    assert.deepEqual(rebuildCartItems([invalid], demoProducts), []);
    await assert.rejects(demoOrderService.createOrder(orderInput({ items: [invalid] })));
  }
  assert.equal(values.has("dsams-demo-orders"), false);
});

test("sold-out, enquiry-only and unknown products are dropped on restoration and reject the entire order", async () => {
  const original = product();
  const valid = line();
  const previousAvailability = original.availability;
  const previousEnquiryOnly = original.enquiryOnly;
  try {
    original.availability = "sold-out";
    assert.deepEqual(rebuildCartItems([valid], demoProducts), []);
    await assert.rejects(demoOrderService.createOrder(orderInput({ items: [valid] })), /cannot be ordered online/);
    original.availability = previousAvailability;
    original.enquiryOnly = true;
    assert.deepEqual(rebuildCartItems([valid], demoProducts), []);
    await assert.rejects(demoOrderService.createOrder(orderInput({ items: [valid] })), /cannot be ordered online/);
  } finally {
    original.availability = previousAvailability;
    original.enquiryOnly = previousEnquiryOnly;
  }
  await assert.rejects(demoOrderService.createOrder(orderInput({ items: [valid, { ...valid, productId: "unknown" }] })), /no longer in the catalogue/);
});

test("orders reprice every item and use the current central business delivery charge and estimate", async () => {
  const delivery = demoBusinessInfo.deliveryOptions.find((option) => option.id === "delivery");
  const previous = { ...delivery };
  try {
    delivery.charge = 123400;
    delivery.estimatedTime = "Changed central sample estimate";
    const valid = line(2);
    const input = orderInput({ fulfilment: "delivery", address: { line1: " 12 Example Lane ", area: "Sample Quarter", city: "Fictional City" }, items: [{ ...valid, unitPrice: 1, name: "forged", selectedVariations: valid.selectedVariations.map((item) => ({ ...item, priceDelta: -999999 })) }] });
    const before = structuredClone(input);
    const order = await demoOrderService.createOrder(input);
    assert.equal(order.status, "demonstration");
    assert.equal(order.currency, "NGN");
    assert.equal(order.items[0].unitPrice, valid.unitPrice);
    assert.equal(order.items[0].lineTotal, valid.unitPrice * 2);
    assert.equal(order.subtotal, valid.unitPrice * 2);
    assert.equal(order.deliveryCharge, 123400);
    assert.equal(order.total, valid.unitPrice * 2 + 123400);
    assert.equal(order.estimatedTime, delivery.estimatedTime);
    assert.equal(order.address.line1, "12 Example Lane");
    assert.deepEqual(input, before);
    assert.deepEqual(await demoOrderService.getOrder(order.reference), order);
    const persisted = JSON.parse(values.get("dsams-demo-orders"));
    assert.deepEqual(persisted[0], JSON.parse(JSON.stringify(order)));
    persisted[0].total = 1;
    persisted[0].items[0].unitPrice = 1;
    values.set("dsams-demo-orders", JSON.stringify(persisted));
    assert.equal((await demoOrderService.getOrder(order.reference)).total, order.total);
  } finally {
    Object.assign(delivery, previous);
  }
});

test("orders validate required customer, fulfilment, delivery, timing and nonempty items", async () => {
  for (const overrides of [
    { customer: null }, { customer: { ...customer(), name: " " } },
    { customer: { ...customer(), phone: "not-a-number" } }, { customer: { ...customer(), email: "bad" } },
    { fulfilment: "teleport" }, { fulfilment: "delivery" },
    { fulfilment: "delivery", address: { line1: "street", area: "", city: "city" } },
    { preferredTime: " " }, { notes: "x".repeat(1001) }, { items: [] }, { items: null },
  ]) await assert.rejects(demoOrderService.createOrder(orderInput(overrides)));
  assert.equal(values.has("dsams-demo-orders"), false);
});

test("unconfigured and invalid centrally configured fulfilment options are rejected", async () => {
  const options = demoBusinessInfo.deliveryOptions;
  try {
    demoBusinessInfo.deliveryOptions = [];
    await assert.rejects(demoOrderService.createOrder(orderInput()), /unavailable/);
    demoBusinessInfo.deliveryOptions = [{ ...options[0], charge: -1 }];
    await assert.rejects(demoOrderService.createOrder(orderInput()), /unavailable/);
  } finally {
    demoBusinessInfo.deliveryOptions = options;
  }
});

test("a failed order save rejects and leaves cart storage and input unchanged", async () => {
  const current = cart();
  const service = createDemoCartService();
  await service.persistCart(current);
  const before = new Map(values);
  const input = orderInput();
  const original = structuredClone(input);
  blockedWrites = true;
  await assert.rejects(demoOrderService.createOrder(input), /Enable browser storage/);
  assert.deepEqual(values, before);
  assert.deepEqual(input, original);
  assert.deepEqual(await service.loadCart(), current);
});

test("corrupt or malformed previous orders do not prevent a valid new order", async () => {
  for (const payload of ["{", "null", "{}", JSON.stringify([null, 1, {}, { reference: "DS-DEMO-BAD" }])]) {
    values.set("dsams-demo-orders", payload);
    const order = await demoOrderService.createOrder(orderInput());
    assert.deepEqual(await demoOrderService.getOrder(order.reference), order);
    assert.equal(JSON.parse(values.get("dsams-demo-orders")).length, 1);
  }
});

test("orders retain the latest 20 structured demonstration records with unique crypto references", async () => {
  const references = new Set();
  for (let index = 0; index < 22; index++) references.add((await demoOrderService.createOrder(orderInput())).reference);
  assert.equal(references.size, 22);
  assert.equal(JSON.parse(values.get("dsams-demo-orders")).length, 20);
  for (const reference of references) assert.match(reference, /^DS-DEMO-[A-F0-9]{32}$/);
});

test("enquiries accept all defined types, normalize required details and allow an empty optional email", async () => {
  for (const type of ["custom-cake", "bulk-bread", "catering", "restaurant", "events", "general"]) {
    const { reference } = await demoEnquiryService.submitEnquiry(enquiryInput({ type, customer: { ...customer(), name: " Demo Guest ", email: "" } }));
    assert.match(reference, /^DS-ENQ-[A-F0-9]{32}$/);
  }
  const saved = JSON.parse(values.get("dsams-demo-enquiries"));
  assert.equal(saved.length, 6);
  assert.equal(saved[0].customer.name, "Demo Guest");
  assert.equal(saved[0].customer.email, "");
  assert.ok(saved[0].createdAt);
  assert.ok(saved[0].id);
});

test("enquiries reject invalid required data, type, email, date and servings before writing", async () => {
  for (const overrides of [
    { type: "invalid" }, { customer: null }, { customer: { ...customer(), name: "" } },
    { customer: { ...customer(), phone: "123" } }, { customer: { ...customer(), email: "bad" } },
    { message: " " }, { message: "x".repeat(4001) }, { eventDate: "2027-02-29" },
    { eventDate: "2000-01-01" }, { servings: "1.5" }, { servings: "0" }, { servings: "100001" },
  ]) await assert.rejects(demoEnquiryService.submitEnquiry(enquiryInput(overrides)));
  assert.equal(values.has("dsams-demo-enquiries"), false);
});

test("enquiries tolerate malformed previous payloads and records", async () => {
  for (const payload of ["{", "null", "{}", JSON.stringify([null, 1, {}, { reference: "DS-ENQ-BAD" }])]) {
    values.set("dsams-demo-enquiries", payload);
    await demoEnquiryService.submitEnquiry(enquiryInput());
    assert.equal(JSON.parse(values.get("dsams-demo-enquiries")).length, 1);
  }
});

test("enquiries retain valid legacy records and cap the history at 30", async () => {
  const legacy = { ...enquiryInput(), id: "enquiry-123", reference: "DS-ENQ-LEGACY", createdAt: "2025-01-01T12:00:00.000Z", eventDate: "2025-02-01" };
  values.set("dsams-demo-enquiries", JSON.stringify([legacy, null]));
  await demoEnquiryService.submitEnquiry(enquiryInput());
  assert.equal(JSON.parse(values.get("dsams-demo-enquiries"))[1].reference, legacy.reference);
  for (let index = 0; index < 31; index++) await demoEnquiryService.submitEnquiry(enquiryInput());
  const saved = JSON.parse(values.get("dsams-demo-enquiries"));
  assert.equal(saved.length, 30);
  assert.equal(new Set(saved.map((item) => item.reference)).size, 30);
});

test("blocked reads and failed writes reject enquiries with actionable errors and preserve input", async () => {
  const input = enquiryInput();
  const original = structuredClone(input);
  blockedReads = true;
  await assert.rejects(demoEnquiryService.submitEnquiry(input), /Enable browser storage/);
  blockedReads = false;
  blockedWrites = true;
  await assert.rejects(demoEnquiryService.submitEnquiry(input), /No real order or enquiry was sent/);
  assert.deepEqual(input, original);
  assert.equal(values.has("dsams-demo-enquiries"), false);
});

test("references do not depend on Math.random", () => {
  const previous = Math.random;
  try {
    Math.random = () => { throw new Error("Insecure random must not be used"); };
    assert.match(createDemoReference("DS-DEMO"), /^DS-DEMO-[A-F0-9]{32}$/);
    assert.match(createDemoReference("DS-ENQ"), /^DS-ENQ-[A-F0-9]{32}$/);
    assert.match(createShortDemoReference("DS-JOB"), /^DS-JOB-[A-F0-9]{6}$/);
  } finally {
    Math.random = previous;
  }
});

test("menu returns only restaurant/drink products and honors category filters", async () => {
  const menu = await demoMenuService.listMenuItems();
  assert.ok(menu.length > 0);
  assert.ok(menu.every((item) => item.kind === "restaurant" || item.kind === "drink"));
  const categoryId = menu[0].categoryId;
  assert.ok((await demoMenuService.listMenuItems({ categoryId })).every((item) => item.categoryId === categoryId));
});

const jobApplicationInput = (overrides = {}) => ({
  roleSlug: "baker",
  roleTitle: "Baker",
  fullName: " Demo Applicant ",
  email: "applicant@example.test",
  phone: "0800 000 0000",
  location: "Okposi",
  experience: "1–2 years",
  availability: "Immediately",
  message: "I enjoy careful bakery work and would like to join the launch team.",
  declaration: true,
  ...overrides,
});

test("careers service lists cloned roles, submits validated applications and caps history at 20", async () => {
  const roles = await demoCareersService.listOpenRoles();
  assert.equal(roles.length, 8);
  const firstTitle = roles[0].title;
  roles[0].title = "Mutated";
  assert.equal((await demoCareersService.getRole(roles[0].slug)).title, firstTitle);

  const references = new Set();
  for (let index = 0; index < 22; index++) {
    const { reference } = await demoCareersService.submitApplication(jobApplicationInput());
    assert.match(reference, /^DS-JOB-[A-F0-9]{6}$/);
    references.add(reference);
  }
  assert.equal(references.size, 22);
  const saved = JSON.parse(values.get("dsams-demo-job-applications"));
  assert.equal(saved.length, 20);
  assert.equal(saved[0].fullName, "Demo Applicant");
  assert.equal(saved[0].status, "demonstration");
});

test("careers service rejects invalid applications and tolerates corrupt storage", async () => {
  for (const overrides of [
    { roleSlug: "nonexistent-role" },
    { fullName: "A" },
    { email: "not-an-email" },
    { phone: "123" },
    { portfolioUrl: "javascript:alert(1)" },
    { message: "Too short" },
    { declaration: false },
  ]) {
    await assert.rejects(demoCareersService.submitApplication(jobApplicationInput(overrides)));
  }
  assert.equal(values.has("dsams-demo-job-applications"), false);

  values.set("dsams-demo-job-applications", "{bad-json");
  const { reference } = await demoCareersService.submitApplication(jobApplicationInput());
  assert.match(reference, /^DS-JOB-[A-F0-9]{6}$/);
  assert.equal(JSON.parse(values.get("dsams-demo-job-applications")).length, 1);

  blockedWrites = true;
  await assert.rejects(
    demoCareersService.submitApplication(jobApplicationInput()),
    /No real order or enquiry was sent/,
  );
});

test("site configuration, business info and structured data integrate the production domain and email", async () => {
  assert.equal(productionSiteUrl.origin, "https://dsamsovenandtable.com");
  assert.equal(siteConfig.email, "hello@dsamsovenandtable.com");
  assert.equal(absoluteUrl("/contact"), "https://dsamsovenandtable.com/contact");

  const business = await demoBusinessInfoService.getBusinessInfo();
  assert.equal(business.emailDisplay, "hello@dsamsovenandtable.com");

  const schema = businessSchema(business);
  assert.equal(schema.url, "https://dsamsovenandtable.com/");
  assert.equal(schema.email, "hello@dsamsovenandtable.com");
  assert.equal(schema.telephone, "+2347048311757");

  const prodSchema = productSchema(demoProducts[0]);
  assert.equal(prodSchema.url, `https://dsamsovenandtable.com/products/${demoProducts[0].slug}`);
});

test("resolveSiteEnvironment always forces noindex on Vercel Preview and respects allowed overrides", () => {
  // 1. VERCEL_ENV=preview + NEXT_PUBLIC_SITE_INDEXABLE=true -> must still be noindex
  const previewWithTrueOverride = resolveSiteEnvironment({
    NODE_ENV: "production",
    VERCEL_ENV: "preview",
    VERCEL_URL: "dsams-git-preview.vercel.app",
    NEXT_PUBLIC_SITE_INDEXABLE: "true",
  });
  assert.equal(previewWithTrueOverride.siteIndexable, false);
  assert.equal(previewWithTrueOverride.siteUrl.origin, "https://dsams-git-preview.vercel.app");

  // 2. VERCEL_ENV=preview + NEXT_PUBLIC_SITE_INDEXABLE=false -> noindex
  const previewWithFalseOverride = resolveSiteEnvironment({
    NODE_ENV: "production",
    VERCEL_ENV: "preview",
    VERCEL_URL: "dsams-git-preview.vercel.app",
    NEXT_PUBLIC_SITE_INDEXABLE: "false",
  });
  assert.equal(previewWithFalseOverride.siteIndexable, false);

  // VERCEL_ENV=preview without override -> noindex
  const previewDefault = resolveSiteEnvironment({
    NODE_ENV: "production",
    VERCEL_ENV: "preview",
    VERCEL_URL: "dsams-git-preview.vercel.app",
  });
  assert.equal(previewDefault.siteIndexable, false);

  // 3. VERCEL_ENV=production + NEXT_PUBLIC_SITE_INDEXABLE=true -> indexable
  const prodTrue = resolveSiteEnvironment({
    NODE_ENV: "production",
    VERCEL_ENV: "production",
    NEXT_PUBLIC_SITE_INDEXABLE: "true",
  });
  assert.equal(prodTrue.siteIndexable, true);
  assert.equal(prodTrue.siteUrl.origin, "https://dsamsovenandtable.com");

  // VERCEL_ENV=production without override -> indexable
  const prodDefault = resolveSiteEnvironment({
    NODE_ENV: "production",
    VERCEL_ENV: "production",
  });
  assert.equal(prodDefault.siteIndexable, true);

  // 4. VERCEL_ENV=production + NEXT_PUBLIC_SITE_INDEXABLE=false -> noindex
  const prodFalse = resolveSiteEnvironment({
    NODE_ENV: "production",
    VERCEL_ENV: "production",
    NEXT_PUBLIC_SITE_INDEXABLE: "false",
  });
  assert.equal(prodFalse.siteIndexable, false);

  // 5. Local development preserves intended non-indexable default & explicit opt-in
  const localDevDefault = resolveSiteEnvironment({
    NODE_ENV: "development",
  });
  assert.equal(localDevDefault.siteIndexable, false);
  assert.equal(localDevDefault.siteUrl.origin, "https://dsamsovenandtable.com");

  const localDevOptIn = resolveSiteEnvironment({
    NODE_ENV: "development",
    NEXT_PUBLIC_SITE_INDEXABLE: "true",
  });
  assert.equal(localDevOptIn.siteIndexable, true);
});

test("serverServices and clientServices expose clean separate boundaries", async () => {
  assert.equal(typeof serverServices.catalogue.listProducts, "function");
  assert.equal(typeof serverServices.businessInfo.getBusinessInfo, "function");
  assert.equal(typeof serverServices.careers.listOpenRoles, "function");
  assert.equal("orders" in serverServices, false);

  assert.equal(typeof clientServices.cart.loadCart, "function");
  assert.equal(typeof clientServices.orders.createOrder, "function");
  assert.equal(typeof clientServices.enquiries.submitEnquiry, "function");
  assert.equal(typeof clientServices.careers.submitApplication, "function");
  assert.equal("catalogue" in clientServices, false);
});

test("local demonstration storage expires stale records with explicit notices and supports explicit clearing", async () => {
  const pastIso = new Date(Date.now() - 60_000).toISOString();
  assert.equal(isExpiredRecord(pastIso), true);
  assert.equal(isExpiredRecord(demoExpiryIso()), false);

  // Expired cart
  values.set("dsams-demo-cart-items", JSON.stringify([line(1)]));
  values.set("dsams-demo-cart-expires-at", pastIso);
  const cartSvc = createDemoCartService();
  const loaded = await cartSvc.loadCart();
  assert.equal(loaded.items.length, 0);
  assert.match(cartSvc.getExpiryNotice() ?? "", /expired after 7 days/i);

  // Explicit clear cart
  await cartSvc.persistCart(cart([line(1)]));
  assert.ok(values.get("dsams-demo-cart-expires-at"));
  await cartSvc.clearCart();
  assert.equal((await cartSvc.loadCart()).items.length, 0);

  // Expired enquiry purged with notice, active retained
  const { reference: activeRef } = await demoEnquiryService.submitEnquiry(enquiryInput());
  const savedEnq = JSON.parse(values.get("dsams-demo-enquiries"));
  savedEnq.push({ ...savedEnq[0], reference: "DS-ENQ-OLD", expiresAt: pastIso });
  values.set("dsams-demo-enquiries", JSON.stringify(savedEnq));
  assert.equal(await demoEnquiryService.countDemonstrationEnquiries(), 1);
  assert.match(demoEnquiryService.getExpiryNotice() ?? "", /expired/i);
  assert.equal(JSON.parse(values.get("dsams-demo-enquiries"))[0].reference, activeRef);
  await demoEnquiryService.clearDemonstrationEnquiries();
  assert.equal(await demoEnquiryService.countDemonstrationEnquiries(), 0);

  // Expired application purged with notice, active retained
  const { reference: jobRef } = await demoCareersService.submitApplication(jobApplicationInput());
  const savedJobs = JSON.parse(values.get("dsams-demo-job-applications"));
  savedJobs.push({ ...savedJobs[0], reference: "DS-JOB-OLD001", expiresAt: pastIso });
  values.set("dsams-demo-job-applications", JSON.stringify(savedJobs));
  assert.equal(await demoCareersService.countDemonstrationApplications(), 1);
  assert.match(demoCareersService.getExpiryNotice() ?? "", /expired/i);
  assert.equal(JSON.parse(values.get("dsams-demo-job-applications"))[0].reference, jobRef);
  await demoCareersService.clearDemonstrationApplications();
  assert.equal(await demoCareersService.countDemonstrationApplications(), 0);
});
