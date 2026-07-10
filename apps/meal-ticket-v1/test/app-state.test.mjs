import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState, dispatchAction } from "../src/app-state.ts";
import { EVENTS_STORAGE_KEY } from "../src/analytics.ts";
import { safeParseState, saveState, STATE_STORAGE_KEY } from "../src/store.ts";

const familyRecipe = {
  id: "family-tomato-egg",
  name: "家里的番茄炒蛋",
  mealTypes: ["lunch", "dinner"],
  slotRoles: ["main"],
  mainIngredients: ["番茄", "鸡蛋"],
  methods: ["炒"],
  minutes: 15,
  tasteTags: ["家庭常吃"],
  childFriendlyLevel: 3,
  equipment: ["炒锅"],
  allergens: ["鸡蛋"],
  source: "family",
  preference: "favorite",
  enabled: true
};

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

test("saveProfile stores other input and meal time limits", () => {
  const state = createInitialState("2026-07-07");
  const next = dispatchAction(state, {
    type: "saveProfile",
    profile: {
      ...state.profile,
      defaultMaxMinutesByMeal: { breakfast: 12, lunch: 25, dinner: 40 },
      otherInputs: [{ field: "avoidItems", text: "不要太油", normalizedTags: ["少油"] }]
    }
  });
  assert.equal(next.profile.defaultMaxMinutesByMeal.dinner, 40);
  assert.equal(next.profile.otherInputs[0].text, "不要太油");
});

test("confirmMeal records meal_confirmed event with timeToConfirm", () => {
  const selected = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "dinner" });
  const generated = dispatchAction(selected, { type: "drawMeal" });
  const confirmed = dispatchAction(generated, { type: "confirmMeal", now: "2026-07-07T12:00:00.000Z" });
  const event = confirmed.events.find((item) => item.type === "meal_confirmed");
  assert(event);
  assert.equal(event.payload.mealType, "dinner");
  assert.equal(typeof event.payload.timeToConfirm, "number");
});

test("rerollMeal and replaceSlot record feedback events", () => {
  const selected = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "breakfast" });
  const generated = dispatchAction(selected, { type: "drawMeal" });
  const rerolled = dispatchAction(generated, { type: "rerollMeal" });
  const replaced = dispatchAction(rerolled, { type: "replaceSlot", slotId: rerolled.tickets.breakfast.dishes[0].slotId });
  assert(replaced.events.some((event) => event.type === "meal_rerolled"));
  assert(replaced.events.some((event) => event.type === "slot_replaced"));
  assert(replaced.feedbackEvents.some((event) => event.type === "slot_replaced"));
});

test("safeParseState falls back to initial state for corrupted JSON", () => {
  const state = safeParseState("{bad json", "2026-07-07");
  assert.equal(state.page, "chooseMeal");
  assert.equal(state.status.breakfast, "pending");
});

test("safeParseState starts a new day while preserving profile, history and family recipes", () => {
  const selected = dispatchAction(createInitialState("2026-07-09"), { type: "selectMeal", mealType: "dinner" });
  const generated = dispatchAction(selected, { type: "drawMeal" });
  const confirmed = dispatchAction(generated, { type: "confirmMeal", now: "2026-07-09T12:00:00.000Z" });
  const previous = {
    ...confirmed,
    profile: { ...confirmed.profile, frequency: "everyday" },
    recipes: [...confirmed.recipes, familyRecipe]
  };

  const next = safeParseState(JSON.stringify(previous), "2026-07-10");

  assert.equal(next.date, "2026-07-10");
  assert.equal(next.page, "chooseMeal");
  assert.equal(next.selectedMeal, null);
  assert.deepEqual(next.status, { breakfast: "pending", lunch: "pending", dinner: "pending" });
  assert.deepEqual(next.tickets, { breakfast: null, lunch: null, dinner: null });
  assert.equal(next.profile.frequency, "everyday");
  assert.equal(next.history.length, 1);
  assert(next.recipes.some((recipe) => recipe.id === familyRecipe.id));
});

test("family recipe actions add, pause, resume and delete a candidate", () => {
  const initial = createInitialState("2026-07-10");
  const opened = dispatchAction(initial, { type: "openFamilyFoods" });
  const added = dispatchAction(opened, { type: "saveFamilyRecipe", recipe: familyRecipe });
  assert.equal(added.page, "familyFoods");
  assert.equal(added.recipes.find((recipe) => recipe.id === familyRecipe.id)?.enabled, true);

  const paused = dispatchAction(added, { type: "toggleFamilyRecipe", recipeId: familyRecipe.id });
  assert.equal(paused.recipes.find((recipe) => recipe.id === familyRecipe.id)?.enabled, false);

  const resumed = dispatchAction(paused, { type: "toggleFamilyRecipe", recipeId: familyRecipe.id });
  assert.equal(resumed.recipes.find((recipe) => recipe.id === familyRecipe.id)?.enabled, true);

  const deleted = dispatchAction(resumed, { type: "deleteFamilyRecipe", recipeId: familyRecipe.id });
  assert(!deleted.recipes.some((recipe) => recipe.id === familyRecipe.id));
});

test("rerollMeal records recipe-level feedback for every rejected dish", () => {
  const selected = dispatchAction(createInitialState("2026-07-10"), { type: "selectMeal", mealType: "breakfast" });
  const generated = dispatchAction(selected, { type: "drawMeal" });
  const rejectedIds = generated.tickets.breakfast.dishes.map((dish) => dish.recipeId).sort();
  const rerolled = dispatchAction(generated, { type: "rerollMeal" });
  const recordedIds = rerolled.feedbackEvents
    .filter((event) => event.type === "meal_rerolled" && event.ticketId === generated.tickets.breakfast.id)
    .map((event) => event.recipeId)
    .sort();
  assert.deepEqual(recordedIds, rejectedIds);
});

test("drawMeal returns a friendly error state when no candidates are available", () => {
  const selected = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "breakfast" });
  const next = dispatchAction({ ...selected, recipes: [] }, { type: "drawMeal" });
  assert.equal(next.page, "mealError");
  assert.match(next.errorMessage, /可选饭票太少/);
});

test("saveProfile ignores invalid other template ids and preserves previous defaults", () => {
  const state = createInitialState("2026-07-07");
  const next = dispatchAction(state, {
    type: "saveProfile",
    profile: {
      ...state.profile,
      defaultTemplateByMeal: {
        ...state.profile.defaultTemplateByMeal,
        breakfast: "other"
      }
    }
  });
  assert.equal(next.profile.defaultTemplateByMeal.breakfast, state.profile.defaultTemplateByMeal.breakfast);
});

test("saveState persists events to the analytics storage key", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value)
  };
  const state = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "breakfast" });
  saveState(state, storage);
  assert(JSON.parse(values.get(STATE_STORAGE_KEY)).events.length > 0);
  assert(JSON.parse(values.get(EVENTS_STORAGE_KEY)).length > 0);
});
