import { test, expect } from "./helpers";

test("robots.txt, sitemap.xml and web manifest expose the production domain", async ({ request }) => {
  const robotsResponse = await request.get("/robots.txt");
  expect(robotsResponse.status()).toBe(200);
  const robotsText = await robotsResponse.text();
  expect(robotsText).toContain("Disallow: /cart");
  expect(robotsText).toContain("Disallow: /checkout");
  expect(robotsText).toContain("Disallow: /order-confirmation");
  expect(robotsText).toContain("Sitemap: https://dsamsovenandtable.com/sitemap.xml");

  const sitemapResponse = await request.get("/sitemap.xml");
  expect(sitemapResponse.status()).toBe(200);
  const sitemapXml = await sitemapResponse.text();
  for (const route of [
    "https://dsamsovenandtable.com/",
    "https://dsamsovenandtable.com/restaurant",
    "https://dsamsovenandtable.com/bakery",
    "https://dsamsovenandtable.com/bread",
    "https://dsamsovenandtable.com/cakes",
    "https://dsamsovenandtable.com/contact",
    "https://dsamsovenandtable.com/careers",
    "https://dsamsovenandtable.com/products/party-jollof-rice",
    "https://dsamsovenandtable.com/careers/baker",
  ]) {
    expect(sitemapXml).toContain(`<loc>${route}</loc>`);
  }
  expect(sitemapXml).not.toContain("/cart</loc>");
  expect(sitemapXml).not.toContain("/checkout</loc>");
  expect(sitemapXml).not.toContain("/order-confirmation</loc>");

  const manifestResponse = await request.get("/manifest.webmanifest");
  expect(manifestResponse.status()).toBe(200);
  const manifest = await manifestResponse.json();
  expect(manifest.name).toBe("D Sams Oven & Table");
  expect(manifest.start_url).toBe("/");

  const wwwResponse = await request.get("/restaurant", {
    headers: { host: "www.dsamsovenandtable.com" },
    maxRedirects: 0,
  });
  expect(wwwResponse.status()).toBe(308);
  expect(wwwResponse.headers()["location"]).toBe("https://dsamsovenandtable.com/restaurant");
});

test("public pages emit canonicals, Open Graph metadata, JSON-LD and business email links", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\/dsamsovenandtable\.com\/?$/);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /^https:\/\/dsamsovenandtable\.com\/?$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index,\s*follow/);

  const jsonLdScripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  const parsed = jsonLdScripts.flatMap((raw) => {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [data];
  });
  const business = parsed.find((entry) => Array.isArray(entry["@type"]) && entry["@type"].includes("Restaurant"));
  expect(business?.url).toBe("https://dsamsovenandtable.com/");
  expect(business?.email).toBe("hello@dsamsovenandtable.com");

  const homeMail = page.locator("main a[href^='mailto:']");
  await expect(homeMail).toHaveAttribute("href", "mailto:hello@dsamsovenandtable.com");
  await expect(page.getByRole("contentinfo").locator("a[href^='mailto:']")).toHaveAttribute(
    "href",
    "mailto:hello@dsamsovenandtable.com",
  );

  await page.goto("/contact");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://dsamsovenandtable.com/contact");
  await expect(page.locator("main a[href^='mailto:']")).toHaveAttribute("href", "mailto:hello@dsamsovenandtable.com");
});

test("private transactional routes remain noindex", async ({ page }) => {
  for (const route of ["/cart", "/checkout", "/order-confirmation"]) {
    await page.goto(route);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
});
