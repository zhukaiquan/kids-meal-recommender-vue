# Meal Ticket V1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-device V1 web app for “智能饭票抽签机” that follows the development-ready spec: choose one meal, generate one meal ticket, reroll the meal, replace one slot, confirm, persist history, and support lightweight configuration.

**Architecture:** Use a small vanilla ES module app so the current repository can ship a working product without introducing a framework first. Keep recommendation logic, seed data, state transitions, storage, analytics, and rendering in separate files; UI calls pure domain functions instead of embedding recommendation rules in DOM code.

**Tech Stack:** Static HTML, CSS, browser ES modules, `localStorage`, Node.js built-in test runner (`node --test`), no external runtime dependencies.

---

## File Structure

- Create: `apps/meal-ticket-v1/index.html`
  - App shell, root node, module entry.
- Create: `apps/meal-ticket-v1/styles.css`
  - Playful warm visual style, responsive mobile-first layout.
- Create: `apps/meal-ticket-v1/src/seed-data.js`
  - Meal types, default profile, templates, recipes, and seed validation helpers.
- Create: `apps/meal-ticket-v1/src/domain.js`
  - Pure functions for ticket generation, rerolling, slot replacement, repeat rules, and validation.
- Create: `apps/meal-ticket-v1/src/store.js`
  - `localStorage` adapter, safe read/write, default fallback.
- Create: `apps/meal-ticket-v1/src/analytics.js`
  - In-memory and persisted event log adapter.
- Create: `apps/meal-ticket-v1/src/app-state.js`
  - Page state machine and user actions.
- Create: `apps/meal-ticket-v1/src/ui.js`
  - Render functions and DOM event binding.
- Create: `apps/meal-ticket-v1/src/main.js`
  - Browser bootstrap.
- Create: `apps/meal-ticket-v1/test/seed-data.test.mjs`
  - Seed data minimum counts and required fields.
- Create: `apps/meal-ticket-v1/test/domain.test.mjs`
  - Recommendation, repeat rules, reroll, and slot replacement tests.
- Create: `apps/meal-ticket-v1/test/app-state.test.mjs`
  - Meal isolation, confirm flow, persistence-ready state transitions.
- Create: `apps/meal-ticket-v1/test/ui.test.mjs`
  - Render string and forbidden action checks.
- Modify: `docs/superpowers/specs/2026-07-06-meal-ticket-dev-ready-spec.md`
  - Add implementation artifact link after the app exists.

## Commands

- Run all app tests:

```bash
node --test apps/meal-ticket-v1/test/*.test.mjs
```

- Run the existing prototype regression test:

```bash
node docs/prototypes/meal-ticket-demo.test.mjs
```

- Serve the app for manual browser checks:

```bash
python3 -m http.server 8765
```

Open:

```text
http://127.0.0.1:8765/apps/meal-ticket-v1/index.html
```

---

### Task 1: App Skeleton And Test Harness

**Files:**
- Create: `apps/meal-ticket-v1/index.html`
- Create: `apps/meal-ticket-v1/styles.css`
- Create: `apps/meal-ticket-v1/src/main.js`
- Create: `apps/meal-ticket-v1/test/seed-data.test.mjs`

- [ ] **Step 1: Write the failing test**

Create `apps/meal-ticket-v1/test/seed-data.test.mjs`:

```js
import assert from "node:assert/strict";
import test from "node:test";
import { mealTypes } from "../src/seed-data.js";

test("seed data exposes the three supported meal types in display order", () => {
  assert.deepEqual(mealTypes.map((meal) => meal.key), ["breakfast", "lunch", "dinner"]);
  assert.deepEqual(mealTypes.map((meal) => meal.label), ["早餐", "午餐", "晚餐"]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test apps/meal-ticket-v1/test/seed-data.test.mjs
```

Expected: FAIL because `apps/meal-ticket-v1/src/seed-data.js` does not exist.

- [ ] **Step 3: Write minimal implementation**

Create `apps/meal-ticket-v1/src/seed-data.js` with `mealTypes`:

```js
export const mealTypes = [
  { key: "breakfast", label: "早餐", symbol: "早" },
  { key: "lunch", label: "午餐", symbol: "午" },
  { key: "dinner", label: "晚餐", symbol: "晚" }
];
```

Create `apps/meal-ticket-v1/index.html`:

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>今天吃啥 · 智能饭票抽签机</title>
  <link rel="stylesheet" href="./styles.css">
</head>
<body>
  <main class="app-shell">
    <section id="appRoot" class="app-screen" aria-live="polite"></section>
  </main>
  <script type="module" src="./src/main.js"></script>
</body>
</html>
```

Create `apps/meal-ticket-v1/styles.css`:

```css
:root {
  --ink: #2d2117;
  --muted: #7b6650;
  --green: #2d7d5b;
  --paper: rgba(255, 255, 255, 0.82);
  --line: rgba(121, 81, 42, 0.18);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: var(--ink);
  background: linear-gradient(135deg, #fff4df 0%, #f8fff2 54%, #eef8ff 100%);
}

button {
  font: inherit;
}

.app-shell {
  width: min(780px, calc(100vw - 28px));
  margin: 0 auto;
  padding: 24px 0;
}

.app-screen {
  min-height: calc(100vh - 48px);
  border: 1px solid var(--line);
  border-radius: 24px;
  background: var(--paper);
  box-shadow: 0 22px 48px rgba(83, 50, 18, 0.12);
  overflow: hidden;
}
```

Create `apps/meal-ticket-v1/src/main.js`:

```js
import { mealTypes } from "./seed-data.js";

const root = document.getElementById("appRoot");
root.innerHTML = `
  <div class="screen-inner">
    <h1>今天先解决哪一餐？</h1>
    <p>先选早餐、午餐或晚餐，再抽这一餐的饭票。</p>
    <ul>
      ${mealTypes.map((meal) => `<li>${meal.label}</li>`).join("")}
    </ul>
  </div>
`;
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
node --test apps/meal-ticket-v1/test/seed-data.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1/index.html apps/meal-ticket-v1/styles.css apps/meal-ticket-v1/src/main.js apps/meal-ticket-v1/src/seed-data.js apps/meal-ticket-v1/test/seed-data.test.mjs
git commit -m "Add meal ticket app skeleton"
```

### Task 2: Seed Data And Validation

**Files:**
- Modify: `apps/meal-ticket-v1/src/seed-data.js`
- Modify: `apps/meal-ticket-v1/test/seed-data.test.mjs`

- [ ] **Step 1: Write failing seed data validation tests**

Append tests that enforce the development-ready content contract:

```js
import {
  defaultProfile,
  templates,
  recipes,
  getRecipeCombinationsByMeal,
  validateSeedData
} from "../src/seed-data.js";

test("default profile enables all V1 meal types with meal-specific time limits", () => {
  assert.deepEqual(defaultProfile.enabledMeals, ["breakfast", "lunch", "dinner"]);
  assert.equal(defaultProfile.defaultMaxMinutesByMeal.breakfast, 15);
  assert.equal(defaultProfile.defaultMaxMinutesByMeal.lunch, 30);
  assert.equal(defaultProfile.defaultMaxMinutesByMeal.dinner, 45);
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test apps/meal-ticket-v1/test/seed-data.test.mjs
```

Expected: FAIL because `defaultProfile`, `templates`, `recipes`, `getRecipeCombinationsByMeal`, and `validateSeedData` are not exported yet.

- [ ] **Step 3: Implement seed data**

Expand `seed-data.js` with:

- `defaultProfile`.
- Six templates from the spec.
- At least 6 candidates for every required slot.
- Recipes tagged with meal type, slot roles, main ingredients, methods, minutes, taste tags, child-friendly level, equipment, allergens.
- `getRecipeCombinationsByMeal`.
- `validateSeedData`.

Keep recipe IDs stable and readable, for example `bf-toast-egg`, `lunch-tomato-beef`, `dinner-teriyaki-chicken`.

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
node --test apps/meal-ticket-v1/test/seed-data.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1/src/seed-data.js apps/meal-ticket-v1/test/seed-data.test.mjs
git commit -m "Add meal ticket seed data"
```

### Task 3: Recommendation Domain

**Files:**
- Create: `apps/meal-ticket-v1/src/domain.js`
- Create: `apps/meal-ticket-v1/test/domain.test.mjs`

- [ ] **Step 1: Write failing domain tests**

Create `apps/meal-ticket-v1/test/domain.test.mjs`:

```js
import assert from "node:assert/strict";
import test from "node:test";
import { defaultProfile, templates, recipes } from "../src/seed-data.js";
import {
  generateMealTicket,
  rerollMealTicket,
  replaceTicketSlot,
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test apps/meal-ticket-v1/test/domain.test.mjs
```

Expected: FAIL because `domain.js` does not exist.

- [ ] **Step 3: Implement pure domain functions**

Create `domain.js` with these exports:

```js
export function generateMealTicket(input) {}
export function rerollMealTicket(input) {}
export function replaceTicketSlot(input) {}
export function toHistoryRecord(ticket, confirmedAt) {}
```

Implementation rules:

- Filter recipes by meal type and slot role.
- Exclude recipes containing any profile allergy or avoid item.
- Prefer recipes not present in 7-day history.
- Score child-friendly level, template tags, main ingredient diversity, and method diversity.
- Compose required template slots only.
- Return `status: "generated"`.
- Include `reasons`.
- Include `generationMeta.relaxedSoftRules` and `generationMeta.rerollCount`.
- Throw `NoMealTicketCandidatesError` only when hard filters leave no valid candidate for a required slot.

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
node --test apps/meal-ticket-v1/test/domain.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1/src/domain.js apps/meal-ticket-v1/test/domain.test.mjs
git commit -m "Add meal ticket recommendation domain"
```

### Task 4: App State, Storage, And Analytics

**Files:**
- Create: `apps/meal-ticket-v1/src/store.js`
- Create: `apps/meal-ticket-v1/src/analytics.js`
- Create: `apps/meal-ticket-v1/src/app-state.js`
- Create: `apps/meal-ticket-v1/test/app-state.test.mjs`

- [ ] **Step 1: Write failing app state tests**

Create `apps/meal-ticket-v1/test/app-state.test.mjs`:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test apps/meal-ticket-v1/test/app-state.test.mjs
```

Expected: FAIL because `app-state.js` does not exist.

- [ ] **Step 3: Implement state and adapters**

Implement:

- `createInitialState(date)`.
- `dispatchAction(state, action)`.
- Actions: `selectMeal`, `home`, `showContext`, `drawMeal`, `rerollMeal`, `replaceSlot`, `confirmMeal`, `openConfig`, `saveProfile`, `saveTemplate`.
- `createMemoryAnalytics()` and `recordEvent`.
- `loadState`, `saveState`, `safeParseState` in `store.js`.

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
node --test apps/meal-ticket-v1/test/app-state.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1/src/store.js apps/meal-ticket-v1/src/analytics.js apps/meal-ticket-v1/src/app-state.js apps/meal-ticket-v1/test/app-state.test.mjs
git commit -m "Add meal ticket state management"
```

### Task 5: Rendered UI Flow

**Files:**
- Create: `apps/meal-ticket-v1/src/ui.js`
- Modify: `apps/meal-ticket-v1/src/main.js`
- Create: `apps/meal-ticket-v1/test/ui.test.mjs`
- Modify: `apps/meal-ticket-v1/styles.css`

- [ ] **Step 1: Write failing UI render tests**

Create `apps/meal-ticket-v1/test/ui.test.mjs`:

```js
import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState, dispatchAction } from "../src/app-state.js";
import { renderApp } from "../src/ui.js";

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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test apps/meal-ticket-v1/test/ui.test.mjs
```

Expected: FAIL because `ui.js` does not exist.

- [ ] **Step 3: Implement render functions and browser binding**

Implement in `ui.js`:

- `renderApp(state)`.
- `bindApp(root, state, dispatch, save)`.
- `renderToday`.
- `renderMealContext`.
- `renderTicket`.
- `renderConfirmed`.
- `renderConfig`.

Modify `main.js` to:

- Load state from `store.js`.
- Render with `bindApp`.
- Save after each action.

Update CSS for:

- Meal cards.
- Ticket card.
- Slot rows.
- Two-action footer.
- Confirmation page.
- Mobile and desktop constraints.

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
node --test apps/meal-ticket-v1/test/ui.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1/src/ui.js apps/meal-ticket-v1/src/main.js apps/meal-ticket-v1/styles.css apps/meal-ticket-v1/test/ui.test.mjs
git commit -m "Add meal ticket UI flow"
```

### Task 6: Configuration Forms

**Files:**
- Modify: `apps/meal-ticket-v1/src/ui.js`
- Modify: `apps/meal-ticket-v1/src/app-state.js`
- Modify: `apps/meal-ticket-v1/test/app-state.test.mjs`
- Modify: `apps/meal-ticket-v1/test/ui.test.mjs`

- [ ] **Step 1: Write failing configuration tests**

Add tests for:

```js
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
```

Add UI assertions that configuration renders:

- `预设选项 + 其他`
- `早餐`
- `午餐`
- `晚餐`
- `保存配置`

- [ ] **Step 2: Run tests to verify they fail**

Run:

```bash
node --test apps/meal-ticket-v1/test/app-state.test.mjs apps/meal-ticket-v1/test/ui.test.mjs
```

Expected: FAIL because config save and config render are not complete.

- [ ] **Step 3: Implement configuration**

Implement:

- Profile form with enabled meals, time limits, allergy chips, avoid chips, and other input.
- Template form with one configurable template per meal.
- `saveProfile` and `saveTemplate` actions.
- `otherInputs` preservation.

- [ ] **Step 4: Run tests to verify they pass**

Run:

```bash
node --test apps/meal-ticket-v1/test/app-state.test.mjs apps/meal-ticket-v1/test/ui.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1/src/ui.js apps/meal-ticket-v1/src/app-state.js apps/meal-ticket-v1/test/app-state.test.mjs apps/meal-ticket-v1/test/ui.test.mjs
git commit -m "Add meal ticket configuration"
```

### Task 7: Persistence, Events, And Spec Link

**Files:**
- Modify: `apps/meal-ticket-v1/src/store.js`
- Modify: `apps/meal-ticket-v1/src/analytics.js`
- Modify: `apps/meal-ticket-v1/test/app-state.test.mjs`
- Modify: `docs/superpowers/specs/2026-07-06-meal-ticket-dev-ready-spec.md`

- [ ] **Step 1: Write failing persistence and event tests**

Add tests that verify:

- Confirming a meal records `meal_confirmed`.
- Rerolling records `meal_rerolled`.
- Replacing a slot records `slot_replaced`.
- `safeParseState` returns default state for corrupted JSON.

Example:

```js
test("safeParseState falls back to initial state for corrupted JSON", () => {
  const state = safeParseState("{bad json", "2026-07-07");
  assert.equal(state.page, "chooseMeal");
  assert.equal(state.status.breakfast, "pending");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```bash
node --test apps/meal-ticket-v1/test/*.test.mjs
```

Expected: FAIL until persistence and event assertions are implemented.

- [ ] **Step 3: Implement persistence and event recording**

Implement:

- Stable storage key: `meal-ticket-v1-state`.
- Stable analytics key: `meal-ticket-v1-events`.
- Corrupted state fallback.
- Event append with timestamp.
- Spec link to `apps/meal-ticket-v1/index.html`.

- [ ] **Step 4: Run tests to verify they pass**

Run:

```bash
node --test apps/meal-ticket-v1/test/*.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1/src/store.js apps/meal-ticket-v1/src/analytics.js apps/meal-ticket-v1/test/app-state.test.mjs docs/superpowers/specs/2026-07-06-meal-ticket-dev-ready-spec.md
git commit -m "Add meal ticket persistence and events"
```

### Task 8: End-To-End Verification

**Files:**
- Modify: `apps/meal-ticket-v1/styles.css`
- Modify: `docs/superpowers/specs/2026-07-06-meal-ticket-dev-ready-spec.md`

- [ ] **Step 1: Run all automated tests**

Run:

```bash
node --test apps/meal-ticket-v1/test/*.test.mjs
node docs/prototypes/meal-ticket-demo.test.mjs
git diff --check
```

Expected:

- App tests PASS.
- Prototype regression PASS.
- Diff check has no output.

- [ ] **Step 2: Run browser smoke test**

Run:

```bash
python3 -m http.server 8765
```

Open:

```text
http://127.0.0.1:8765/apps/meal-ticket-v1/index.html
```

Manual smoke path:

1. Select 早餐.
2. Click 抽早餐.
3. Click 换这个 on the first slot.
4. Click 换早餐.
5. Click 就做这餐.
6. Confirm page shows `这餐定了`.
7. Click 返回今日页.
8. 早餐 status shows `已确认`.
9. 午餐 and 晚餐 are not generated.

- [ ] **Step 3: Check responsive layout**

Check:

- 390x844 mobile width has no horizontal scroll.
- 1280x900 desktop width keeps ticket readable.
- Buttons do not wrap into broken labels.
- No UI cards are nested inside other cards.
- The palette remains warm and playful, not serious dashboard-like.

- [ ] **Step 4: Update spec verification note**

Append a short implementation note to the development-ready spec:

```md
## 17. 当前实现

V1 静态 Web app 位于 `apps/meal-ticket-v1/index.html`。自动化验证命令为 `node --test apps/meal-ticket-v1/test/*.test.mjs`。
```

- [ ] **Step 5: Commit**

```bash
git add apps/meal-ticket-v1 docs/superpowers/specs/2026-07-06-meal-ticket-dev-ready-spec.md
git commit -m "Verify meal ticket V1 app"
```

## Self-Review Checklist

- Every V1 requirement in `2026-07-06-meal-ticket-dev-ready-spec.md` maps to at least one task above.
- The plan starts with domain and data tests before production logic.
- UI work begins after domain and state behavior are covered.
- Configuration is included in V1 and can be developed after the P0 main path.
- Persistence, event logging, and history are included before final verification.
- The forbidden bottom actions are covered in UI tests.
- The plan uses exact paths and exact verification commands.
