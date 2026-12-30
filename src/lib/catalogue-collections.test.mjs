import test from "node:test";
import assert from "node:assert/strict";
import { productsForCollection } from "./catalogue-collections.ts";

const sample = [
  { id: "1", kind: "restaurant", categoryId: "rice" },
  { id: "2", kind: "bread", categoryId: "loaves" },
  { id: "3", kind: "cake", categoryId: "birthday-cakes" },
  { id: "4", kind: "bread", categoryId: "bread-bundles" },
  { id: "5", kind: "bundle", categoryId: "bundles" },
  { id: "6", kind: "drink", categoryId: "drinks" },
];

test("productsForCollection assigns restaurant, bakery, bread and cakes consistently", () => {
  assert.deepEqual(
    productsForCollection("restaurant", sample).map((p) => p.id),
    ["1", "5", "6"],
  );
  assert.deepEqual(
    productsForCollection("bakery", sample).map((p) => p.id),
    ["2", "3", "4"],
  );
  assert.deepEqual(productsForCollection("bread", sample).map((p) => p.id), ["2", "4"]);
  assert.deepEqual(productsForCollection("cakes", sample).map((p) => p.id), ["3"]);
});