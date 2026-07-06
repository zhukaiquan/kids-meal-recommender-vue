import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("./meal-ticket-demo.html", import.meta.url), "utf8");

assert(!html.includes("state-strip"), "demo should not render a bottom cross-meal status strip");
assert(!html.includes("state-cell"), "demo should not render cross-meal state cells on ticket screens");
assert(!html.includes("做过了"), "whole-ticket completion should use scoped wording, not generic 做过了");
assert(!html.includes(">不喜欢<"), "whole-ticket feedback should not use generic 不喜欢");
assert(!html.includes(">太麻烦<"), "whole-ticket feedback should not use generic 太麻烦");
assert(html.includes("就做这餐"), "ticket screen should include scoped completion action");
assert(!html.includes(">这餐不合适<"), "ticket screen should not include a third whole-meal action");
assert(!html.includes(">这餐太麻烦<"), "ticket screen should not include a fourth whole-meal action");
assert(html.includes("这餐定了"), "demo should include a post-confirmation screen");

const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)?.[1];
assert(script, "demo should contain an inline script");

const elements = {
  appRoot: { innerHTML: "" }
};

const context = {
  document: {
    getElementById: (id) => elements[id],
    addEventListener: () => {}
  },
  console
};

vm.createContext(context);
vm.runInContext(script, context);

assert.equal(context.state.step, "choose", "initial step should ask the user to choose a meal");
assert.match(elements.appRoot.innerHTML, /今天先解决哪一餐/);
assert.doesNotMatch(elements.appRoot.innerHTML, /这餐的默认模板/);

context.selectMeal("breakfast");
assert.equal(context.state.step, "context", "selecting a meal should enter meal context");
assert.equal(context.state.selected, "breakfast");
assert.equal(context.state.tickets.breakfast, null, "selecting a meal must not auto-generate a ticket");
assert.match(elements.appRoot.innerHTML, /早餐两件套/);
assert.match(elements.appRoot.innerHTML, /抽早餐/);
assert.doesNotMatch(elements.appRoot.innerHTML, /午餐简餐/);
assert.doesNotMatch(elements.appRoot.innerHTML, /一荤一素/);

context.drawMeal();
assert.equal(context.state.step, "ticket", "drawing should move into ticket screen");
assert.equal(context.state.status.breakfast, "已生成");
assert.equal(context.state.tickets.lunch, null, "drawing breakfast must not generate lunch");
assert.equal(context.state.tickets.dinner, null, "drawing breakfast must not generate dinner");
assert.match(elements.appRoot.innerHTML, /今日早餐/);
assert.match(elements.appRoot.innerHTML, /换早餐/);
assert.match(elements.appRoot.innerHTML, /就做这餐/);
assert.doesNotMatch(elements.appRoot.innerHTML, /这餐不合适/);
assert.doesNotMatch(elements.appRoot.innerHTML, /这餐太麻烦/);
assert.doesNotMatch(elements.appRoot.innerHTML, /午餐[\s\S]*待抽/);

const wholeMealActions = [...elements.appRoot.innerHTML.matchAll(/data-action="(accept|draw|not-fit|too-hard)"/g)].map((match) => match[1]);
assert.deepEqual(wholeMealActions, ["accept", "draw"], "ticket screen should only expose confirm and whole-meal reroll");

const before = context.state.tickets.breakfast.dishes[0].name;
context.changeSlot(0);
assert.notEqual(context.state.tickets.breakfast.dishes[0].name, before, "change-slot should replace one current-meal item");
assert.equal(context.state.tickets.lunch, null);
assert.equal(context.state.tickets.dinner, null);

context.acceptMeal();
assert.equal(context.state.step, "confirmed");
assert.equal(context.state.status.breakfast, "已确认");
assert.match(elements.appRoot.innerHTML, /这餐定了/);
assert.match(elements.appRoot.innerHTML, /返回今日页/);
assert.doesNotMatch(elements.appRoot.innerHTML, /换早餐/);

console.log("meal ticket demo checks passed");
