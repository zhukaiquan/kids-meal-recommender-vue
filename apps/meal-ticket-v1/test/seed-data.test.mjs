import assert from "node:assert/strict";
import test from "node:test";
import { mealTypes } from "../src/seed-data.js";

test("seed data exposes the three supported meal types in display order", () => {
  assert.deepEqual(mealTypes.map((meal) => meal.key), ["breakfast", "lunch", "dinner"]);
  assert.deepEqual(mealTypes.map((meal) => meal.label), ["早餐", "午餐", "晚餐"]);
});
