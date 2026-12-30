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
  ]) {
    expect(sitemapXml).toContain(`<loc>${route}</loc>`);
  }
  expect(sitemapXml).not.toContain("<loc>https://dsamsovenandtable.com/careers/baker</loc>");
  expect(sitemapXml).not.toContain("<loc>https://dsamsovenandtable.com/careers/not-open</loc>");
  expect(sitemapXml).not.toContain("/cart</loc>");
  expect(sitemapXml).not.toContain("/checkout</loc>");
  expect(sitemapXml).not.toContain("/order-confirmation</loc>");

  const manifestResponse = await request.get("/manifest.webmanifest");
  expect(manifestResponse.status()).toBe(200);
  const manifest = await manifestResponse.json();
  expect(manifest.id).toBe("/");
  expect(manifest.name).toBe("D Sams Oven & Table");
  expect(manifest.short_name).toBe("D Sams");
  expect(manifest.start_url).toBe("/");
  expect(manifest.scope).toBe("/");
  expect(manifest.display).toBe("standalone");
  expect(manifest.background_color).toBe("#fbf7ef");
  expect(manifest.theme_color).toBe("#963c24");
  expect(manifest.icons).toEqual([
    { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ]);

  for (const iconPath of [
    "/favicon.ico",
    "/favicon-32x32.png",
    "/favicon-48x48.png",
    "/apple-touch-icon.png",
    "/icon-192.png",
    "/icon-512.png",
    "/icon-maskable-512.png",
  ]) {
    const iconResp = await request.get(iconPath);
    expect(iconResp.status(), `${iconPath} should return 200`).toBe(200);
    expect((await iconResp.body()).byteLength, `${iconPath} should be non-empty`).toBeGreaterThan(200);
  }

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

  await expect(page.locator("main a[href^='mailto:']").first()).toHaveAttribute(
    "href",
    "mailto:hello@dsamsovenandtable.com",
  );
  await expect(page.getByRole("contentinfo").locator("a[href^='mailto:']")).toHaveAttribute(
    "href",
    "mailto:hello@dsamsovenandtable.com",
  );

  await page.goto("/contact");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://dsamsovenandtable.com/contact");
  await expect(page.locator("main a[href^='mailto:']").first()).toHaveAttribute(
    "href",
    "mailto:hello@dsamsovenandtable.com",
  );
});

test("private transactional and draft policy routes remain noindex", async ({ page }) => {
  for (const route of ["/cart", "/checkout", "/order-confirmation", "/privacy", "/terms", "/refunds", "/allergens"]) {
    await page.goto(route);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
});

test("security headers include Content-Security-Policy with zero browser CSP violations", async ({ page }) => {
  const violations: string[] = [];
  await page.addInitScript(() => {
    const win = window as unknown as { __cspViolations: string[] };
    win.__cspViolations = [];
    document.addEventListener("securitypolicyviolation", (event) => {
      win.__cspViolations.push(`${event.violatedDirective}:${event.blockedURI}`);
    });
  });

  for (const route of ["/", "/restaurant", "/products/party-jollof-rice", "/contact", "/enquiries", "/careers", "/privacy"]) {
    const response = await page.goto(route);
    const csp = response?.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'self'");
    violations.push(
      ...(await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations)),
    );
  }

  expect(violations).toEqual([]);
});

test("browser exposes official favicon, apple-touch-icon, and valid Chrome manifest", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/apple-touch-icon.png");
  const iconHrefs = await page
    .locator('link[rel="icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(iconHrefs).toEqual(
    expect.arrayContaining([
      "/favicon.ico",
      "/favicon-32x32.png",
      "/favicon-48x48.png",
      "/icon-192.png",
      "/icon-512.png",
    ]),
  );

  const cdp = await page.context().newCDPSession(page);
  const appManifest = await cdp.send("Page.getAppManifest");
  expect(appManifest.errors).toEqual([]);
  expect(appManifest.url).toContain("/manifest.webmanifest");
  await cdp.detach();
});
