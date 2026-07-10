import assert from "node:assert/strict";
import test from "node:test";
import { toLocalDateKey } from "../src/date.ts";

test("toLocalDateKey formats the local calendar date", () => {
  const localDate = new Date(2026, 6, 10, 23, 30, 0);
  assert.equal(toLocalDateKey(localDate), "2026-07-10");
});
