import assert from "node:assert/strict";
import test from "node:test";
import {
  defaultProfile,
  getRecipeCombinationsByMeal,
  mealTypes,
  recipes,
  templates,
  validateSeedData
} from "../src/seed-data.ts";

test("seed data exposes the three supported meal types in display order", () => {
  assert.deepEqual(mealTypes.map((meal) => meal.key), ["breakfast", "lunch", "dinner"]);
  assert.deepEqual(mealTypes.map((meal) => meal.label), ["早餐", "午餐", "晚餐"]);
});

test("default profile enables all V1 meal types with meal-specific time limits", () => {
  assert.deepEqual(defaultProfile.enabledMeals, ["breakfast", "lunch", "dinner"]);
  assert.equal(defaultProfile.defaultMaxMinutesByMeal.breakfast, 15);
  assert.equal(defaultProfile.defaultMaxMinutesByMeal.lunch, 30);
  assert.equal(defaultProfile.defaultMaxMinutesByMeal.dinner, 45);
  assert.equal(defaultProfile.defaultTemplateByMeal.breakfast, "tpl-breakfast-two");
  assert.equal(defaultProfile.defaultTemplateByMeal.lunch, "tpl-lunch-simple");
  assert.equal(defaultProfile.defaultTemplateByMeal.dinner, "tpl-dinner-two");
  assert.deepEqual(defaultProfile.allergies, []);
});

test("each meal has at least one default template", () => {
  for (const meal of ["breakfast", "lunch", "dinner"]) {
    assert(templates.some((template) => template.mealTypes.includes(meal)), `${meal} missing template`);
  }
});

test("seed recipes include required operational fields", () => {
  for (const recipe of recipes) {
    assert(recipe.id);
    assert(recipe.name);
    assert(recipe.mealTypes.length > 0);
    assert(recipe.slotRoles.length > 0);
    assert(recipe.mainIngredients.length > 0);
    assert(recipe.methods.length > 0);
    assert(Number.isInteger(recipe.minutes));
    assert(recipe.tasteTags.length > 0);
    assert([1, 2, 3].includes(recipe.childFriendlyLevel));
    assert(Array.isArray(recipe.equipment));
    assert(Array.isArray(recipe.allergens));
  }
});

test("each meal has at least 14 possible seed combinations", () => {
  const combinations = getRecipeCombinationsByMeal(templates, recipes);
  assert(combinations.breakfast >= 14);
  assert(combinations.lunch >= 14);
  assert(combinations.dinner >= 14);
});

test("validateSeedData returns no errors for bundled seeds", () => {
  assert.deepEqual(validateSeedData({ templates, recipes }), []);
});
