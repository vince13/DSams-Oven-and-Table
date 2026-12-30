# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ordering.spec.ts >> same product and options merge; different options remain separate; remove all
- Location: tests/ordering.spec.ts:78:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('article', { name: 'Party Jollof Rice', exact: true })
Expected: 2
Received: 1
Timeout:  12000ms

Call log:
  - Expect "toHaveCount" getByRole('article', { name: 'Party Jollof Rice', exact: true }) with timeout 12000ms
  - waiting for getByRole('article', { name: 'Party Jollof Rice', exact: true })
    - locator resolved to 0 elements
    - unexpected value "0"
    25 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - link "Skip to main content" [ref=f1e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=f1e3]:
    - banner [ref=f1e4]:
      - generic [ref=f1e6]:
        - paragraph [ref=f1e7]: Frontend demonstration · Sample menu, pricing and ordering
        - generic [ref=f1e8]: Demo experience
      - generic [ref=f1e10]:
        - link "D Sams Oven and Table home" [ref=f1e11] [cursor=pointer]:
          - /url: /
          - img "D Sams Oven & Table" [ref=f1e12]
        - generic [ref=f1e13]:
          - link "Shopping cart with 2 items" [ref=f1e14] [cursor=pointer]:
            - /url: /cart
            - generic [ref=f1e18]: "2"
          - button "Open navigation menu" [ref=f1e19]
    - main [ref=f1e21]:
      - generic [ref=f1e22]:
        - generic [ref=f1e23]:
          - link "Back to the menu" [ref=f1e24] [cursor=pointer]:
            - /url: /restaurant
          - list "Ordering progress" [ref=f1e27]:
            - listitem [ref=f1e28]:
              - generic [ref=f1e29]: "01"
              - text: Your cart
            - listitem [ref=f1e30]:
              - generic [ref=f1e31]: "02"
              - text: Guest checkout
            - listitem [ref=f1e32]:
              - generic [ref=f1e33]: "03"
              - text: Demo confirmation
          - paragraph [ref=f1e34]: From our oven to your everyday
          - heading "Your good-food line-up." [level=1] [ref=f1e35]
          - paragraph [ref=f1e36]: A fresh loaf, a favourite meal, a little something sweet. All together in one basket.
        - complementary "Demonstration and privacy warning" [ref=f1e37]:
          - generic [ref=f1e40]:
            - paragraph [ref=f1e41]: A little taste of the experience. Not a real order.
            - paragraph [ref=f1e42]: Use fictitious details only — never enter real personal information. This demo saves an order in this browser only. Nothing is sent to D Sams, no payment is taken, and no collection or delivery is booked.
        - status [ref=f1e43]
        - generic [ref=f1e45]:
          - region "On the table" [ref=f1e46]:
            - generic [ref=f1e47]:
              - heading "On the table" [level=2] [ref=f1e48]
              - generic [ref=f1e49]: 2 items
            - list [ref=f1e50]:
              - listitem [ref=f1e51]:
                - article "Party Jollof Rice" [ref=f1e52]:
                  - link "View Party Jollof Rice" [ref=f1e53] [cursor=pointer]:
                    - /url: /products/party-jollof-rice
                    - img "Rice and browned chicken portions on a white plate (demonstration concept photo)" [ref=f1e54]
                  - generic [ref=f1e55]:
                    - generic [ref=f1e56]:
                      - heading [level=3] [ref=f1e57]:
                        - link "Party Jollof Rice" [ref=f1e58] [cursor=pointer]:
                          - /url: /products/party-jollof-rice
                      - paragraph [ref=f1e59]: ₦20,000
                    - paragraph [ref=f1e60]: "Protein: Grilled fish · Portion: Large"
                    - paragraph [ref=f1e61]: ₦10,000 each
                    - generic [ref=f1e62]:
                      - generic [ref=f1e63]:
                        - generic [ref=f1e64]: Quantity for Party Jollof Rice
                        - generic [ref=f1e65]:
                          - button "Decrease quantity" [ref=f1e66]
                          - 'status "Quantity for Party Jollof Rice: 2" [ref=f1e68]': "2"
                          - button "Increase quantity" [ref=f1e69]
                      - button "Remove Party Jollof Rice" [ref=f1e71]: Remove
            - generic [ref=f1e75]:
              - link "Add a little more" [ref=f1e76] [cursor=pointer]:
                - /url: /bakery
              - button "Clear cart" [ref=f1e80]
          - complementary "Your order summary" [ref=f1e84]:
            - paragraph [ref=f1e85]: Made for your moment
            - heading "Your order summary" [level=2] [ref=f1e86]
            - generic [ref=f1e87]:
              - generic [ref=f1e88]:
                - term [ref=f1e89]: Subtotal
                - definition [ref=f1e90]: ₦20,000
              - generic [ref=f1e91]:
                - term [ref=f1e92]: Collection / delivery
                - definition [ref=f1e93]: Choose at checkout
              - generic [ref=f1e94]:
                - term [ref=f1e95]: Items total
                - definition [ref=f1e96]: ₦20,000
            - paragraph [ref=f1e97]: Illustrative prices. Select collection or delivery at checkout to see any configured demo charge.
            - link "Continue to guest checkout" [ref=f1e98] [cursor=pointer]:
              - /url: /checkout
            - paragraph [ref=f1e101]: No account. No payment. A local demonstration only.
    - contentinfo [ref=f1e102]:
      - generic [ref=f1e103]:
        - generic [ref=f1e104]:
          - generic [ref=f1e105]:
            - link "D Sams Oven and Table home" [ref=f1e106] [cursor=pointer]:
              - /url: /
              - img "D Sams Oven & Table" [ref=f1e107]
            - paragraph [ref=f1e108]: Good food. Warm moments.
            - paragraph [ref=f1e109]: A demonstration digital experience for a bakery, restaurant and celebration kitchen. Sample content will be replaced with approved business information.
          - generic [ref=f1e110]:
            - navigation "Shop links" [ref=f1e111]:
              - heading "Shop" [level=2] [ref=f1e112]
              - list [ref=f1e113]:
                - listitem [ref=f1e114]:
                  - link "Full Menu" [ref=f1e115] [cursor=pointer]:
                    - /url: /menu
                - listitem [ref=f1e116]:
                  - link "Restaurant menu" [ref=f1e117] [cursor=pointer]:
                    - /url: /restaurant
                - listitem [ref=f1e118]:
                  - link "The bakery" [ref=f1e119] [cursor=pointer]:
                    - /url: /bakery
                - listitem [ref=f1e120]:
                  - link "Bread shop" [ref=f1e121] [cursor=pointer]:
                    - /url: /bread
                - listitem [ref=f1e122]:
                  - link "Cakes & pastries" [ref=f1e123] [cursor=pointer]:
                    - /url: /cakes
                - listitem [ref=f1e124]:
                  - link "Your cart" [ref=f1e125] [cursor=pointer]:
                    - /url: /cart
            - navigation "Company links" [ref=f1e126]:
              - heading "D Sams" [level=2] [ref=f1e127]
              - list [ref=f1e128]:
                - listitem [ref=f1e129]:
                  - link "Our story" [ref=f1e130] [cursor=pointer]:
                    - /url: /about
                - listitem [ref=f1e131]:
                  - link "Contact & location" [ref=f1e132] [cursor=pointer]:
                    - /url: /contact
                - listitem [ref=f1e133]:
                  - link "Custom orders & enquiries" [ref=f1e134] [cursor=pointer]:
                    - /url: /enquiries
                - listitem [ref=f1e135]:
                  - link "Careers" [ref=f1e136] [cursor=pointer]:
                    - /url: /careers
            - generic [ref=f1e137]:
              - heading "Visit & enquire" [level=2] [ref=f1e138]
              - list [ref=f1e139]:
                - listitem [ref=f1e140]: Court Area Okposi, Ohaozara LGA, Ebonyi State
                - listitem [ref=f1e144]:
                  - link "070 483 11757" [ref=f1e147] [cursor=pointer]:
                    - /url: tel:+2347048311757
                - listitem [ref=f1e148]:
                  - link "hello@dsamsovenandtable.com" [ref=f1e152] [cursor=pointer]:
                    - /url: mailto:hello@dsamsovenandtable.com
                - listitem [ref=f1e153]:
                  - generic [ref=f1e157]:
                    - generic [ref=f1e158]: "Monday – Friday: 8:00 AM – 8:00 PM"
                    - generic [ref=f1e159]: "Saturday: 9:00 AM – 9:00 PM"
                    - generic [ref=f1e160]: "Sunday: 10:00 AM – 7:00 PM"
                    - generic [ref=f1e161]: Sample hours · to be confirmed
        - generic [ref=f1e163]:
          - paragraph [ref=f1e164]: © 2026 D Sams Oven & Table. Frontend demonstration.
          - navigation "Policies" [ref=f1e165]:
            - link "Privacy (draft)" [ref=f1e166] [cursor=pointer]:
              - /url: /privacy
            - link "Terms (draft)" [ref=f1e167] [cursor=pointer]:
              - /url: /terms
            - link "Refunds (draft)" [ref=f1e168] [cursor=pointer]:
              - /url: /refunds
            - link "Allergens (draft)" [ref=f1e169] [cursor=pointer]:
              - /url: /allergens
          - paragraph [ref=f1e170]: No orders, payments or enquiries are transmitted from this preview.
  - alert [ref=f1e171]
```

# Test source

```ts
  1   | import { test, expect, addJollof, money, capture, trackSubmissions, demoProducts } from "./helpers";
  2   | 
  3   | for (const fulfilment of ["delivery", "collection"] as const) {
  4   |   test(`real cross-category cart through ${fulfilment} confirmation and reload`, async ({ page }, info) => {
  5   |     await addJollof(page);
  6   |     await page.goto("/cakes");
  7   |     await page.getByRole("button", { name: "Add Cinnamon Rolls to order", exact: true }).click();
  8   |     await page.goto("/bread");
  9   |     // A no-variation bread bundle verifies quick-add from a second catalogue.
  10  |     await page.getByRole("button", { name: "Add Weekend Bread Box to order", exact: true }).click();
  11  |     await page.goto("/cart");
  12  |     await expect(page.getByRole("article")).toHaveCount(3);
  13  |     const rice = page.getByRole("article", { name: "Party Jollof Rice", exact: true });
  14  |     await expect(rice).toContainText("Protein: Grilled fish");
  15  |     await expect(rice).toContainText("Portion: Large");
  16  |     await expect(rice).toContainText(`${money(1_000_000)} each`);
  17  |     await expect(rice).toContainText(money(2_000_000));
  18  |     await rice.getByRole("button", { name: "Increase quantity" }).click();
  19  |     await expect(rice.locator("output")).toHaveText("3");
  20  |     await page.reload();
  21  |     await expect(rice.locator("output")).toHaveText("3");
  22  |     await rice.getByRole("button", { name: "Decrease quantity" }).click();
  23  |     await page.getByRole("button", { name: "Remove Cinnamon Rolls" }).click();
  24  |     await expect(page.getByRole("article")).toHaveCount(2);
  25  |     await expect(page.getByRole("article", { name: "Cinnamon Rolls", exact: true })).toHaveCount(0);
  26  |     const subtotal = 3_100_000; // 2 × 10,000 rice + 11,000 bread box, in kobo.
  27  |     await expect(page.locator("dl").filter({ hasText: "Subtotal" })).toContainText(money(subtotal));
  28  |     await capture(page, info, `${fulfilment}-cart`);
  29  |     await page.getByRole("link", { name: "Continue to guest checkout" }).click();
  30  |     await page.getByRole("button", { name: "Review demo order" }).click();
  31  |     const summary = page.locator("main").getByRole("alert");
  32  |     await expect(summary).toContainText("A few things need your attention");
  33  |     await expect(summary).toBeFocused();
  34  |     await summary.getByRole("link", { name: /fictitious guest name/ }).click();
  35  |     await expect(page.getByLabel("Fictitious guest name", { exact: true })).toBeFocused();
  36  |     await page.getByRole("button", { name: "Use fictitious sample details" }).click();
  37  |     const charge = fulfilment === "delivery" ? 250_000 : 0;
  38  |     if (fulfilment === "delivery") {
  39  |       await page.getByRole("radio", { name: /Local delivery/ }).check();
  40  |       await page.getByLabel("Street address", { exact: true }).fill("");
  41  |       await page.getByRole("button", { name: "Review demo order" }).click();
  42  |       await expect(page.locator("main").getByRole("alert")).toContainText(/address/i);
  43  |       await page.getByLabel("Street address", { exact: true }).fill("12 Example Lane");
  44  |     }
  45  |     await page.getByLabel("Order notes").fill("Fictional QA order; no actual preparation requested.");
  46  |     const totals = page.locator("aside").filter({ has: page.getByRole("heading", { name: "On your table" }) }).locator("dl");
  47  |     await expect(totals).toContainText(money(subtotal + charge));
  48  |     await expect(totals).toContainText(fulfilment === "delivery" ? money(charge) : "Free");
  49  |     await capture(page, info, `${fulfilment}-checkout`);
  50  |     await page.getByRole("button", { name: "Review demo order" }).click();
  51  |     await expect(page.getByRole("heading", { name: "Your demo, at a glance." })).toBeVisible();
  52  |     await expect(page.getByText("12 Example Lane", { exact: true })).toHaveCount(fulfilment === "delivery" ? 1 : 0);
  53  |     await capture(page, info, `${fulfilment}-review`);
  54  |     const transmissions = trackSubmissions(page);
  55  |     await page.getByRole("button", { name: "Create local demo order" }).click();
  56  |     await expect(page.locator("main").getByRole("alert")).toContainText("Confirm that all details are fictitious");
  57  |     expect(await page.evaluate(() => localStorage.getItem("dsams-demo-orders"))).toBeNull();
  58  |     await page.getByRole("checkbox").check();
  59  |     await page.getByRole("button", { name: "Create local demo order" }).evaluate((button: HTMLButtonElement) => { button.click(); button.click(); });
  60  |     await expect(page).toHaveURL(/\/order-confirmation\/DS-DEMO-/);
  61  |     await expect(page.getByText("Local demo saved", { exact: true })).toBeVisible();
  62  |     await page.reload();
  63  |     await expect(page.getByText("guest@example.test", { exact: true })).toBeVisible();
  64  |     await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-orders") ?? "[]").length)).toBe(1);
  65  |     const order = await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-orders") ?? "[]")[0]);
  66  |     expect(order.items).toHaveLength(2);
  67  |     expect(order.subtotal).toBe(subtotal);
  68  |     expect(order.deliveryCharge).toBe(charge);
  69  |     expect(order.total).toBe(subtotal + charge);
  70  |     expect(order.fulfilment).toBe(fulfilment);
  71  |     if (fulfilment === "collection") expect(order.address).toBeUndefined();
  72  |     expect(await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-cart-items") ?? "[]"))).toEqual([]);
  73  |     expect(transmissions).toEqual([]);
  74  |     await capture(page, info, `${fulfilment}-confirmation`);
  75  |   });
  76  | }
  77  | 
  78  | test("same product and options merge; different options remain separate; remove all", async ({ page }) => {
  79  |   await addJollof(page, 1);
  80  |   await page.getByRole("button", { name: /^Add to order ·/ }).click();
  81  |   await page.getByRole("radio", { name: /Regular/ }).check();
  82  |   await page.getByRole("button", { name: /^Add to order ·/ }).click();
  83  |   await page.goto("/cart");
  84  |   const rows = page.getByRole("article", { name: "Party Jollof Rice", exact: true });
> 85  |   await expect(rows).toHaveCount(2);
      |                      ^ Error: expect(locator).toHaveCount(expected) failed
  86  |   await expect(rows.filter({ hasText: "Portion: Large" }).locator("output")).toHaveText("2");
  87  |   await expect(rows.filter({ hasText: "Portion: Regular" }).locator("output")).toHaveText("1");
  88  |   await page.getByRole("button", { name: "Remove Party Jollof Rice", exact: true }).first().click();
  89  |   await page.getByRole("button", { name: "Remove Party Jollof Rice", exact: true }).click();
  90  |   await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeVisible();
  91  |   await page.goto("/checkout");
  92  |   await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeVisible();
  93  | });
  94  | 
  95  | test("multiple cake variations and quantity calculate exact price", async ({ page }, info) => {
  96  |   await page.goto("/products/vanilla-celebration-cake");
  97  |   await page.getByRole("radio", { name: /8 inch/ }).check();
  98  |   await page.getByRole("radio", { name: /Chocolate/ }).check();
  99  |   await page.getByRole("button", { name: "Increase quantity" }).click();
  100 |   // 45,000 + 15,000 + 3,000 = 63,000 per cake; two = 126,000.
  101 |   await expect(page.getByRole("button", { name: `Add to order · ${money(12_600_000)}`, exact: true })).toBeEnabled();
  102 |   await page.getByRole("button", { name: /^Add to order ·/ }).click();
  103 |   await page.goto("/cart");
  104 |   const cake = page.getByRole("article", { name: demoProducts.find((product) => product.slug === "vanilla-celebration-cake")!.name, exact: true });
  105 |   await expect(cake).toContainText("Size: 8 inch");
  106 |   await expect(cake).toContainText("Flavour: Chocolate");
  107 |   await expect(cake).toContainText(`${money(6_300_000)} each`);
  108 |   await expect(cake).toContainText(money(12_600_000));
  109 |   await capture(page, info, "cake-options-cart");
  110 | });
  111 | 
```