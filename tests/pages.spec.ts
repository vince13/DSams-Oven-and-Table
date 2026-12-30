import { test, expect, capture, demoProducts, money, noOverflow } from "./helpers";

test("site favicon is served", async ({ request }) => {
  expect((await request.get("/favicon.ico")).status()).toBe(200);
});

test("business logos retain navbar sizing and use a compact transparent footer", async ({ page }, info) => {
  await page.goto("/");
  const header = page.getByRole("banner").first();
  const footer = page.getByRole("contentinfo");
  const homeLink = "D Sams Oven and Table home";
  const headerLogo = header.getByRole("link", { name: homeLink });
  const footerLogo = footer.getByRole("link", { name: homeLink });
  for (const [link, filename] of [[headerLogo, "dsams-logo-transparent.png"], [footerLogo, "dsams-logo-transparent.png"]] as const) {
    await expect(link).toHaveAttribute("href", "/");
    const image = link.getByRole("img", { name: "D Sams Oven & Table", exact: true });
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("src", new RegExp(filename.replaceAll(".", "\\.")));
    await expect.poll(() => image.evaluate((element) => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)).toBe(true);
  }
  await expect(footerLogo).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(footerLogo.getByRole("img")).toHaveCSS("width", info.project.name === "mobile-375" ? "112px" : "144px");
  await expect(headerLogo.getByRole("img")).toHaveCSS("height", info.project.name === "mobile-375" ? "64px" : "72px");
  await noOverflow(page);
  await header.screenshot({ path: info.outputPath("business-logo-header.png") });
  await footer.screenshot({ path: info.outputPath("business-logo-footer.png") });
});

test("confirmed business phone is displayed with tap-to-call links", async ({ page }) => {
  await page.goto("/contact");
  const number = "070 483 11757";
  const mainTel = page.locator("main").getByRole("link", { name: number, exact: true });
  await expect(mainTel.first()).toBeVisible();
  const mainCount = await mainTel.count();
  expect(mainCount).toBeGreaterThanOrEqual(1);
  for (let index = 0; index < mainCount; index += 1) {
    await expect(mainTel.nth(index)).toHaveAttribute("href", "tel:+2347048311757");
  }
  await expect(page.getByRole("contentinfo").getByRole("link", { name: number, exact: true })).toHaveAttribute(
    "href",
    "tel:+2347048311757",
  );
  await expect(page.locator("main")).not.toContainText("Awaiting confirmation");
});

const routes = ["/", "/restaurant", "/bread", "/bakery", "/cakes", "/products", "/about", "/contact", "/enquiries", "/careers", "/careers/privacy", "/cart", "/checkout", "/order-confirmation", "/order-confirmation/DS-DEMO-MISSING"];
for (const route of routes) {
  test(`page health and visual evidence: ${route}`, async ({ page }, info) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.getByRole("banner").first()).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await capture(page, info, route === "/" ? "home" : route.slice(1).replaceAll("/", "-"));
  });
}

test("every catalogue product loads with working images and correct purchase state", async ({ page }, info) => {
  test.setTimeout(240_000);
  // All products at desktop, representative purchase states at smaller widths.
  const products = info.project.name === "desktop-1440" ? demoProducts : demoProducts.filter((p) => ["party-jollof-rice", "butter-croissants", "wedding-and-event-cake"].includes(p.slug) || p.availability === "sold-out");
  for (const product of products) {
    await test.step(product.slug, async () => {
      expect((await page.goto(`/products/${product.slug}`))?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveText(product.name);
      if (product.enquiryOnly || product.availability === "pre-order") {
        await expect(page.getByRole("heading", { name: "Price on enquiry" })).toBeVisible();
        await expect(page.getByRole("button", { name: /^Add to order/ })).toHaveCount(0);
      } else if (product.availability === "sold-out") {
        await expect(page.getByRole("button", { name: "Sold out", exact: true }).first()).toBeDisabled();
      } else {
        const unitPrice = product.price + (product.variations ?? []).filter((v) => v.required).reduce((sum, v) => sum + v.options[0].priceDelta, 0);
        await expect(page.getByRole("button", { name: `Add to order · ${money(unitPrice)}`, exact: true })).toBeEnabled();
      }
      await capture(page, info, product.slug);
    });
  }
});

for (const route of ["/restaurant", "/bread", "/cakes", "/bakery", "/products"]) {
  test(`search, categories, sorting, reset and empty filters: ${route}`, async ({ page }) => {
    await page.goto(route);
    const results = page.locator("#catalogue-results");
    const cards = results.getByRole("article");
    await expect(cards.first()).toBeVisible();
    const initial = await cards.count();
    const search = page.getByRole("searchbox", { name: "Search this collection" });
    const firstName = await cards.first().getByRole("heading").innerText();
    await search.fill(firstName);
    await expect(cards).toHaveCount(1);
    await expect(cards.first().getByRole("heading")).toHaveText(firstName);
    await search.fill("zzzz-no-such-meal-qa");
    await expect(cards).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Nothing on this table just yet." })).toBeVisible();
    await page.getByRole("button", { name: "Show all items" }).click();
    await expect(cards).toHaveCount(initial);
    const categories = page.getByRole("group", { name: "Product category", exact: true }).getByRole("button");
    for (let index = 1; index < await categories.count(); index++) {
      const category = categories.nth(index);
      const count = Number((await category.innerText()).match(/\d+$/)?.[0]);
      await category.click();
      await expect(category).toHaveAttribute("aria-pressed", "true");
      await expect(cards).toHaveCount(count);
    }
    await page.getByRole("button", { name: "Clear filters" }).click();
    await page.getByRole("combobox", { name: "Sort products" }).selectOption("name");
    const names = await cards.getByRole("heading").allTextContents();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const priceByName = new Map(demoProducts.map((p) => [p.name, p.price + (p.variations ?? []).reduce((sum, v) => sum + (v.required ? Math.min(...v.options.map((o) => o.priceDelta)) : Math.min(0, ...v.options.map((o) => o.priceDelta))), 0)]));
    for (const sort of ["price-asc", "price-desc"]) {
      await page.getByRole("combobox", { name: "Sort products" }).selectOption(sort);
      const prices = (await cards.getByRole("heading").allTextContents()).map((name) => priceByName.get(name)!);
      expect(prices).toEqual([...prices].sort((a, b) => sort === "price-asc" ? a - b : b - a));
    }
    await page.getByRole("button", { name: "Clear filters" }).click();
    if (route === "/restaurant") {
      for (const meal of ["Breakfast", "Lunch", "Dinner"]) {
        await page.getByRole("button", { name: new RegExp(`^${meal}$`, "i") }).click();
        const names = await cards.getByRole("heading").allTextContents();
        expect(names.length).toBeGreaterThan(0);
        for (const name of names) expect(demoProducts.find((p) => p.name === name)?.mealPeriods).toContain(meal.toLowerCase());
      }
    }
  });
}

test("catalogue submenu keeps contrasting colours when selected and hovered", async ({ page }) => {
  await page.goto("/restaurant");
  const groups = [
    { name: "What time is your table?", background: "rgb(40, 35, 30)" },
    { name: "Product category", background: "rgb(150, 60, 36)" },
  ];
  for (const { name, background } of groups) {
    const buttons = page.getByRole("group", { name, exact: true }).getByRole("button");
    const first = buttons.nth(0);
    const second = buttons.nth(1);
    await expect(first).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(first).toHaveCSS("background-color", background);
    await second.click();
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await expect(second).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(second).toHaveCSS("background-color", background);
    await second.hover();
    await expect(second).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(second).toHaveCSS("background-color", background);
    await expect(first).toHaveCSS("color", "rgb(40, 35, 30)");
    await expect(first).toHaveCSS("background-color", "rgb(255, 253, 249)");
    await first.click();
    await expect(first).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(first).toHaveCSS("background-color", background);
  }
});

test("keyboard skip link reaches main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
});

test("mobile navigation opens by keyboard, escapes, restores focus, and navigates", async ({ page }, info) => {
  test.skip(info.project.name === "desktop-1440", "Desktop uses inline navigation");
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open navigation menu" });
  await open.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Restaurant", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect.soft(open, "Escape must return focus to the menu trigger").toBeFocused();
  await open.click();
  await dialog.getByRole("link", { name: "Bread", exact: true }).click();
  await expect(page).toHaveURL(/\/bread$/);
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
});

test("mobile modal navigation contains keyboard focus", async ({ page }, info) => {
  test.skip(info.project.name === "desktop-1440", "Desktop uses inline navigation");
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(dialog.getByRole("link", { name: "Restaurant", exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(await dialog.evaluate((el) => el.contains(document.activeElement)), "aria-modal navigation must not let focus escape behind the dialog").toBe(true);
});
