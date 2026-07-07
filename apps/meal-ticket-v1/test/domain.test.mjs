import assert from "node:assert/strict";
import test from "node:test";
import { defaultProfile, recipes, templates } from "../src/seed-data.js";
import {
  generateMealTicket,
  replaceTicketSlot,
  rerollMealTicket,
  toHistoryRecord
} from "../src/domain.js";

const baseInput = {
  date: "2026-07-07",
  profile: defaultProfile,
  templates,
  recipes,
  history: [],
  feedbackEvents: []
};

test("generateMealTicket creates one ticket for the selected meal only", () => {
  const ticket = generateMealTicket({ ...baseInput, mealType: "breakfast" });
  assert.equal(ticket.mealType, "breakfast");
  assert.equal(ticket.status, "generated");
  assert(ticket.dishes.length >= 2);
  assert(ticket.estimatedMinutes <= defaultProfile.defaultMaxMinutesByMeal.breakfast);
});

test("generateMealTicket respects allergy hard filters", () => {
  const profile = { ...defaultProfile, allergies: ["虾"] };
  const ticket = generateMealTicket({ ...baseInput, profile, mealType: "lunch" });
  assert(!ticket.dishes.some((dish) => dish.recipeName.includes("虾")));
});

test("generateMealTicket avoids confirmed dish names from the previous 7 days", () => {
  const first = generateMealTicket({ ...baseInput, mealType: "dinner" });
  const history = [toHistoryRecord(first, "2026-07-07T10:00:00.000Z")];
  const second = generateMealTicket({ ...baseInput, mealType: "dinner", date: "2026-07-08", history });
  const firstNames = new Set(first.dishes.map((dish) => dish.recipeName));
  assert(second.dishes.every((dish) => !firstNames.has(dish.recipeName)));
});

test("generateMealTicket uses the configured default template for the selected meal", () => {
  const profile = {
    ...defaultProfile,
    defaultTemplateByMeal: {
      ...defaultProfile.defaultTemplateByMeal,
      dinner: "tpl-dinner-soup"
    }
  };
  const ticket = generateMealTicket({ ...baseInput, profile, mealType: "dinner" });
  assert.equal(ticket.templateId, "tpl-dinner-soup");
  assert.equal(ticket.dishes.length, 3);
});

test("rerollMealTicket changes the whole current ticket and increments reroll count", () => {
  const first = generateMealTicket({ ...baseInput, mealType: "lunch" });
  const second = rerollMealTicket({ ...baseInput, mealType: "lunch", previousTicket: first });
  assert.equal(second.mealType, "lunch");
  assert.equal(second.generationMeta.rerollCount, first.generationMeta.rerollCount + 1);
  assert.notDeepEqual(second.dishes.map((dish) => dish.recipeId), first.dishes.map((dish) => dish.recipeId));
});

test("replaceTicketSlot changes only the requested slot", () => {
  const ticket = generateMealTicket({ ...baseInput, mealType: "breakfast" });
  const targetSlotId = ticket.dishes[0].slotId;
  const replaced = replaceTicketSlot({ ...baseInput, ticket, slotId: targetSlotId });
  assert.notEqual(replaced.dishes[0].recipeId, ticket.dishes[0].recipeId);
  assert.deepEqual(replaced.dishes.slice(1), ticket.dishes.slice(1));
});
