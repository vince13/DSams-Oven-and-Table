# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ordering.spec.ts >> real cross-category cart through delivery confirmation and reload
- Location: tests/ordering.spec.ts:4:3

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('article')
Expected: 3
Received: 2
Timeout:  12000ms

Call log:
  - Expect "toHaveCount" getByRole('article') with timeout 12000ms
  - waiting for getByRole('article')
    - locator resolved to 0 elements
    - unexpected value "0"
    26 × locator resolved to 2 elements
       - unexpected value "2"

```

# Page snapshot

```yaml
- generic [active] [ref=f3e1]:
  - link "Skip to main content" [ref=f3e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=f3e3]:
    - banner [ref=f3e4]:
      - paragraph [ref=f3e7]: Frontend demonstration · Sample menu, pricing and ordering
      - generic [ref=f3e9]:
        - link "D Sams Oven and Table home" [ref=f3e10] [cursor=pointer]:
          - /url: /
          - img "D Sams Oven & Table" [ref=f3e11]
        - generic [ref=f3e12]:
          - link "Shopping cart with 3 items" [ref=f3e13] [cursor=pointer]:
            - /url: /cart
            - generic [ref=f3e17]: "3"
          - button "Open navigation menu" [ref=f3e18]
    - main [ref=f3e20]:
      - generic [ref=f3e21]:
        - generic [ref=f3e22]:
          - link "Back to the menu" [ref=f3e23] [cursor=pointer]:
            - /url: /restaurant
          - list "Ordering progress" [ref=f3e26]:
            - listitem [ref=f3e27]:
              - generic [ref=f3e28]: "01"
              - text: Your cart
            - listitem [ref=f3e29]:
              - generic [ref=f3e30]: "02"
              - text: Guest checkout
            - listitem [ref=f3e31]:
              - generic [ref=f3e32]: "03"
              - text: Demo confirmation
          - paragraph [ref=f3e33]: From our oven to your everyday
          - heading "Your good-food line-up." [level=1] [ref=f3e34]
          - paragraph [ref=f3e35]: A fresh loaf, a favourite meal, a little something sweet. All together in one basket.
        - complementary "Demonstration and privacy warning" [ref=f3e36]:
          - generic [ref=f3e39]:
            - paragraph [ref=f3e40]: A little taste of the experience. Not a real order.
            - paragraph [ref=f3e41]: Use fictitious details only — never enter real personal information. This demo saves an order in this browser only. Nothing is sent to D Sams, no payment is taken, and no collection or delivery is booked.
        - status [ref=f3e42]
        - generic [ref=f3e44]:
          - region "On the table" [ref=f3e45]:
            - generic [ref=f3e46]:
              - heading "On the table" [level=2] [ref=f3e47]
              - generic [ref=f3e48]: 3 items
            - list [ref=f3e49]:
              - listitem [ref=f3e50]:
                - article "Party Jollof Rice" [ref=f3e51]:
                  - link "View Party Jollof Rice" [ref=f3e52] [cursor=pointer]:
                    - /url: /products/party-jollof-rice
                    - img "Rice and browned chicken portions on a white plate (demonstration concept photo)" [ref=f3e53]
                  - generic [ref=f3e54]:
                    - generic [ref=f3e55]:
                      - heading [level=3] [ref=f3e56]:
                        - link "Party Jollof Rice" [ref=f3e57] [cursor=pointer]:
                          - /url: /products/party-jollof-rice
                      - paragraph [ref=f3e58]: ₦20,000
                    - paragraph [ref=f3e59]: "Protein: Grilled fish · Portion: Large"
                    - paragraph [ref=f3e60]: ₦10,000 each
                    - generic [ref=f3e61]:
                      - generic [ref=f3e62]:
                        - generic [ref=f3e63]: Quantity for Party Jollof Rice
                        - generic [ref=f3e64]:
                          - button "Decrease quantity" [ref=f3e65]
                          - 'status "Quantity for Party Jollof Rice: 2" [ref=f3e67]': "2"
                          - button "Increase quantity" [ref=f3e68]
                      - button "Remove Party Jollof Rice" [ref=f3e70]: Remove
              - listitem [ref=f3e74]:
                - article "Cinnamon Rolls" [ref=f3e75]:
                  - link "View Cinnamon Rolls" [ref=f3e76] [cursor=pointer]:
                    - /url: /products/cinnamon-rolls
                    - img "Spiral pastries with dark swirls and a light sugar dusting (demonstration concept photo)" [ref=f3e77]
                  - generic [ref=f3e78]:
                    - generic [ref=f3e79]:
                      - heading [level=3] [ref=f3e80]:
                        - link "Cinnamon Rolls" [ref=f3e81] [cursor=pointer]:
                          - /url: /products/cinnamon-rolls
                      - paragraph [ref=f3e82]: ₦3,500
                    - paragraph [ref=f3e83]: ₦3,500 each
                    - generic [ref=f3e84]:
                      - generic [ref=f3e85]:
                        - generic [ref=f3e86]: Quantity for Cinnamon Rolls
                        - generic [ref=f3e87]:
                          - button "Decrease quantity" [disabled] [ref=f3e88]
                          - 'status "Quantity for Cinnamon Rolls: 1" [ref=f3e90]': "1"
                          - button "Increase quantity" [ref=f3e91]
                      - button "Remove Cinnamon Rolls" [ref=f3e93]: Remove
            - generic [ref=f3e97]:
              - link "Add a little more" [ref=f3e98] [cursor=pointer]:
                - /url: /bakery
              - button "Clear cart" [ref=f3e102]
          - complementary "Your order summary" [ref=f3e106]:
            - paragraph [ref=f3e107]: Made for your moment
            - heading "Your order summary" [level=2] [ref=f3e108]
            - generic [ref=f3e109]:
              - generic [ref=f3e110]:
                - term [ref=f3e111]: Subtotal
                - definition [ref=f3e112]: ₦23,500
              - generic [ref=f3e113]:
                - term [ref=f3e114]: Collection / delivery
                - definition [ref=f3e115]: Choose at checkout
              - generic [ref=f3e116]:
                - term [ref=f3e117]: Items total
                - definition [ref=f3e118]: ₦23,500
            - paragraph [ref=f3e119]: Illustrative prices. Select collection or delivery at checkout to see any configured demo charge.
            - link "Continue to guest checkout" [ref=f3e120] [cursor=pointer]:
              - /url: /checkout
            - paragraph [ref=f3e123]: No account. No payment. A local demonstration only.
    - contentinfo [ref=f3e124]:
      - generic [ref=f3e125]:
        - generic [ref=f3e126]:
          - generic [ref=f3e127]:
            - link "D Sams Oven and Table home" [ref=f3e128] [cursor=pointer]:
              - /url: /
              - img "D Sams Oven & Table" [ref=f3e129]
            - paragraph [ref=f3e130]: Good food. Warm moments.
            - paragraph [ref=f3e131]: A demonstration digital experience for a bakery, restaurant and celebration kitchen. Sample content will be replaced with approved business information.
          - generic [ref=f3e132]:
            - navigation "Shop links" [ref=f3e133]:
              - heading "Shop" [level=2] [ref=f3e134]
              - list [ref=f3e135]:
                - listitem [ref=f3e136]:
                  - link "Full Menu" [ref=f3e137] [cursor=pointer]:
                    - /url: /menu
                - listitem [ref=f3e138]:
                  - link "Restaurant menu" [ref=f3e139] [cursor=pointer]:
                    - /url: /restaurant
                - listitem [ref=f3e140]:
                  - link "The bakery" [ref=f3e141] [cursor=pointer]:
                    - /url: /bakery
                - listitem [ref=f3e142]:
                  - link "Bread shop" [ref=f3e143] [cursor=pointer]:
                    - /url: /bread
                - listitem [ref=f3e144]:
                  - link "Cakes & pastries" [ref=f3e145] [cursor=pointer]:
                    - /url: /cakes
                - listitem [ref=f3e146]:
                  - link "Your cart" [ref=f3e147] [cursor=pointer]:
                    - /url: /cart
            - navigation "Company links" [ref=f3e148]:
              - heading "D Sams" [level=2] [ref=f3e149]
              - list [ref=f3e150]:
                - listitem [ref=f3e151]:
                  - link "Our story" [ref=f3e152] [cursor=pointer]:
                    - /url: /about
                - listitem [ref=f3e153]:
                  - link "Contact & location" [ref=f3e154] [cursor=pointer]:
                    - /url: /contact
                - listitem [ref=f3e155]:
                  - link "Custom orders & enquiries" [ref=f3e156] [cursor=pointer]:
                    - /url: /enquiries
                - listitem [ref=f3e157]:
                  - link "Careers" [ref=f3e158] [cursor=pointer]:
                    - /url: /careers
            - generic [ref=f3e159]:
              - heading "Visit & enquire" [level=2] [ref=f3e160]
              - list [ref=f3e161]:
                - listitem [ref=f3e162]: Court Area Okposi, Ohaozara LGA, Ebonyi State
                - listitem [ref=f3e166]:
                  - link "070 483 11757" [ref=f3e169] [cursor=pointer]:
                    - /url: tel:+2347048311757
                - listitem [ref=f3e170]:
                  - link "hello@dsamsovenandtable.com" [ref=f3e174] [cursor=pointer]:
                    - /url: mailto:hello@dsamsovenandtable.com
                - listitem [ref=f3e175]:
                  - generic [ref=f3e179]:
                    - generic [ref=f3e180]: "Monday – Friday: 8:00 AM – 8:00 PM"
                    - generic [ref=f3e181]: "Saturday: 9:00 AM – 9:00 PM"
                    - generic [ref=f3e182]: "Sunday: 10:00 AM – 7:00 PM"
                    - generic [ref=f3e183]: Sample hours · to be confirmed
        - generic [ref=f3e185]:
          - paragraph [ref=f3e186]: © 2026 D Sams Oven & Table. Frontend demonstration.
          - navigation "Policies" [ref=f3e187]:
            - link "Privacy (draft)" [ref=f3e188] [cursor=pointer]:
              - /url: /privacy
            - link "Terms (draft)" [ref=f3e189] [cursor=pointer]:
              - /url: /terms
            - link "Refunds (draft)" [ref=f3e190] [cursor=pointer]:
              - /url: /refunds
            - link "Allergens (draft)" [ref=f3e191] [cursor=pointer]:
              - /url: /allergens
          - paragraph [ref=f3e192]: No orders, payments or enquiries are transmitted from this preview.
  - alert [ref=f3e193]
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
> 12  |     await expect(page.getByRole("article")).toHaveCount(3);
      |                                             ^ Error: expect(locator).toHaveCount(expected) failed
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
  85  |   await expect(rows).toHaveCount(2);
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