import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createInitialState, dispatchAction } from "../src/app-state.ts";
import { renderApp } from "../src/ui.ts";

test("today page renders meal choices and not all meal tickets", () => {
  const html = renderApp(createInitialState("2026-07-07"));
  assert.match(html, /今天先解决哪一餐/);
  assert.match(html, /早餐/);
  assert.match(html, /午餐/);
  assert.match(html, /晚餐/);
  assert.doesNotMatch(html, /今日早餐[\s\S]*今日午餐[\s\S]*今日晚餐/);
});

test("ticket page exposes only confirm and whole-meal reroll as meal actions", () => {
  const selected = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "breakfast" });
  const generated = dispatchAction(selected, { type: "drawMeal" });
  const html = renderApp(generated);
  assert.match(html, /就做这餐/);
  assert.match(html, /换早餐/);
  assert.doesNotMatch(html, /这餐不合适/);
  assert.doesNotMatch(html, /这餐太麻烦/);
  assert.doesNotMatch(html, />做过了</);
  assert.doesNotMatch(html, />不喜欢</);
});

test("confirmed page renders one return action and no reroll action", () => {
  const selected = dispatchAction(createInitialState("2026-07-07"), { type: "selectMeal", mealType: "breakfast" });
  const generated = dispatchAction(selected, { type: "drawMeal" });
  const confirmed = dispatchAction(generated, { type: "confirmMeal", now: "2026-07-07T12:00:00.000Z" });
  const html = renderApp(confirmed);
  assert.match(html, /这餐定了/);
  assert.match(html, /返回今日页/);
  assert.doesNotMatch(html, /换早餐/);
});

test("config page renders preset choices and other input controls", () => {
  const config = dispatchAction(createInitialState("2026-07-07"), { type: "openConfig" });
  const html = renderApp(config);
  assert.match(html, /预设选项 \+ 其他/);
  assert.match(html, /name="enabledMeals"/);
  assert.match(html, /name="template-breakfast"/);
  assert.match(html, /name="template-lunch"/);
  assert.match(html, /name="template-dinner"/);
  assert.match(html, /早餐/);
  assert.match(html, /午餐/);
  assert.match(html, /晚餐/);
  assert.match(html, /一碗搞定/);
  assert.match(html, /一荤一素/);
  assert.match(html, /其他/);
  assert.match(html, /data-action="save-profile"/);
  assert.match(html, /保存配置/);
});

test("vue root keeps immutable state shallow and actions bound through the template", () => {
  const source = readFileSync(new URL("../src/App.vue", import.meta.url), "utf8");
  assert.match(source, /shallowRef<MealState>\(loadState\(\)\)/);
  assert.match(source, /<section[\s\S]*@click="handleClick"/);
  assert.doesNotMatch(source, /addEventListener\(['"]click['"]/);
});

test("today page shows the configured meal time limit", () => {
  const state = createInitialState("2026-07-10");
  const configured = dispatchAction(state, {
    type: "saveProfile",
    profile: {
      ...state.profile,
      defaultMaxMinutesByMeal: {
        ...state.profile.defaultMaxMinutesByMeal,
        dinner: 25
      }
    }
  });
  const html = renderApp(configured);
  assert.match(html, /一荤一素 · 25 分钟内/);
});

test("meal error page gives a recovery path instead of a blank crash", () => {
  const state = {
    ...createInitialState("2026-07-07"),
    page: "mealError",
    selectedMeal: "breakfast",
    errorMessage: "可选饭票太少了。已优先避开忌口和过敏，你可以放宽时间或补充菜谱。"
  };
  const html = renderApp(state);
  assert.match(html, /可选饭票太少/);
  assert.match(html, /调整偏好/);
  assert.match(html, /返回今日页/);
});

test("today page links to family foods and family foods page renders management controls", () => {
  const initial = createInitialState("2026-07-10");
  assert.match(renderApp(initial), /家庭常吃/);

  const familyRecipe = {
    id: "family-steamed-egg",
    name: "家里的蒸蛋",
    mealTypes: ["breakfast", "dinner"],
    slotRoles: ["main"],
    mainIngredients: ["鸡蛋"],
    methods: ["蒸"],
    minutes: 12,
    tasteTags: ["家庭常吃"],
    childFriendlyLevel: 3,
    equipment: ["蒸锅"],
    allergens: ["鸡蛋"],
    source: "family",
    preference: "favorite",
    enabled: true
  };
  const state = dispatchAction(
    { ...initial, recipes: [...initial.recipes, familyRecipe] },
    { type: "openFamilyFoods" }
  );
  const html = renderApp(state);
  assert.match(html, /家里的蒸蛋/);
  assert.match(html, /data-family-food-form/);
  assert.match(html, /name="familyFoodName"/);
  assert.match(html, /name="familyMealTypes"/);
  assert.match(html, /name="familySlotRole"/);
  assert.match(html, /data-action="saveFamilyFoodForm"/);
  assert.match(html, /data-action="toggleFamilyRecipe"/);
  assert.match(html, /data-action="deleteFamilyRecipe"/);
});
