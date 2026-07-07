import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState, dispatchAction } from "../src/app-state.js";

test("selectMeal enters context without generating other meals", () => {
  const state = createInitialState("2026-07-07");
  const next = dispatchAction(state, { type: "selectMeal", mealType: "breakfast" });
  assert.equal(next.page, "mealContext");
  assert.equal(next.selectedMeal, "breakfast");
  assert.equal(next.tickets.breakfast, null);
  assert.equal(next.tickets.lunch, null);
  assert.equal(next.tickets.dinner, null);
});

test("drawMeal generates only the selected meal", () => {
  const state = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "breakfast" });
  const next = dispatchAction(state, { type: "drawMeal" });
  assert.equal(next.page, "mealTicket");
  assert.equal(next.status.breakfast, "generated");
  assert.equal(next.status.lunch, "pending");
  assert.equal(next.tickets.lunch, null);
});

test("confirmMeal enters confirmation page and records history", () => {
  const selected = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "dinner" });
  const generated = dispatchAction(selected, { type: "drawMeal" });
  const confirmed = dispatchAction(generated, { type: "confirmMeal", now: "2026-07-07T12:00:00.000Z" });
  assert.equal(confirmed.page, "mealConfirmed");
  assert.equal(confirmed.status.dinner, "confirmed");
  assert.equal(confirmed.history.length, 1);
});
