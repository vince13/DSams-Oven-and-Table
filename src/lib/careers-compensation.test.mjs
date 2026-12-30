import assert from "node:assert/strict";
import test from "node:test";
import { publicCompensationLabel } from "./careers-compensation.ts";

test("empty or placeholder compensation is not shown as awaiting approval", () => {
  assert.equal(publicCompensationLabel(""), "Confirmed during recruitment");
  assert.equal(publicCompensationLabel("Awaiting confirmation"), "Confirmed during recruitment");
  assert.equal(publicCompensationLabel("Awaiting approval"), "Confirmed during recruitment");
  assert.equal(publicCompensationLabel("₦80,000 monthly"), "₦80,000 monthly");
});
