import { expect, test } from "@playwright/test";
import type { CartItem, DeliveryOption } from "@/types";
import { createOrderInput, emptyFields, validateCheckout } from "./checkout-validation";

const fields = { ...emptyFields, name: "Demo Guest", phone: "00000000000", email: "guest@example.test", line1: "12 Example Lane", area: "Sample Quarter", city: "Fictional City" };
const options: DeliveryOption[] = [
  { id: "collection", name: "Sample collection", description: "Sample", charge: 0, estimatedTime: "Sample time" },
  { id: "delivery", name: "Sample delivery", description: "Sample", charge: 123400, estimatedTime: "Sample time" },
];
const item: CartItem = { lineId: "sample-loaf", productId: "sample-loaf", slug: "sample-loaf", name: "Sample Loaf", kind: "bread", image: { src: "/images/bakery-table.jpg", alt: "Illustrative bread" }, quantity: 2, unitPrice: 100000, currency: "NGN", selectedVariations: [] };

test("validation: collection accepts fictitious details without an address", () => {
  expect(validateCheckout({ ...fields, line1: "", area: "", city: "" }, "collection", options, [item], true)).toEqual({});
});

test("validation: delivery requires street, area and city", () => {
  const errors = validateCheckout({ ...fields, line1: " ", area: "", city: "" }, "delivery", options, [item], true);
  expect(Object.keys(errors).sort()).toEqual(["area", "city", "line1"]);
});

test("validation: empty details, empty cart and missing acknowledgement cannot pass", () => {
  const errors = validateCheckout(emptyFields, "collection", options, [], false);
  expect(Object.keys(errors).sort()).toEqual(["acknowledgement", "email", "items", "name", "phone"]);
});

test("validation: invalid phone, email, notes and unavailable fulfilment are rejected", () => {
  const errors = validateCheckout({ ...fields, phone: "call me", email: "invalid", notes: "x".repeat(1001) }, "delivery", [options[0]], [item], true);
  expect(Object.keys(errors).sort()).toEqual(["email", "fulfilment", "notes", "phone"]);
  expect(validateCheckout(fields, "delivery", [{ ...options[1], charge: -1 }], [item], true)).toHaveProperty("fulfilment");
});

test("validation: preferred timing must be a real future time", () => {
  const now = new Date("2026-01-01T12:00:00").getTime();
  for (const scheduledTime of ["", "not-a-date", "2025-01-01T12:00"]) expect(validateCheckout({ ...fields, timing: "scheduled", scheduledTime }, "collection", options, [item], true, now)).toHaveProperty("scheduledTime");
  expect(validateCheckout({ ...fields, timing: "scheduled", scheduledTime: "2027-01-01T12:00" }, "collection", options, [item], true, now)).toEqual({});
});

test("input: trims guest fields, omits collection address, and snapshots cart items", () => {
  const input = createOrderInput({ ...fields, name: " Demo Guest ", notes: " sample note " }, "collection", [item]);
  expect(input.customer.name).toBe("Demo Guest");
  expect(input.address).toBeUndefined();
  expect(input.notes).toBe("sample note");
  expect(input.items).toEqual([item]);
  expect(input.items[0]).not.toBe(item);
});

test("input: delivery includes optional address fields and local-time preference", () => {
  const input = createOrderInput({ ...fields, line2: " Suite Example ", state: " Example State ", landmark: " Example Park ", timing: "scheduled", scheduledTime: "2099-01-01T12:00" }, "delivery", [item]);
  expect(input.address).toMatchObject({ line1: "12 Example Lane", line2: "Suite Example", state: "Example State", landmark: "Example Park" });
  expect(input.preferredTime).toContain("browser local time; preference only");
});
