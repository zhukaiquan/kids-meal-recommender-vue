import type { Action, FamilyPreference, MealState, MealStatus, MealType, SlotRole } from './types'

const mealLabels: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐'
}

const statusLabels: Record<MealStatus, string> = {
  pending: '待抽',
  generated: '已生成',
  confirmed: '已确认'
}

const slotRoleLabels: Record<SlotRole, string> = {
  staple: '主食',
  main: '主菜',
  pairing: '搭配',
  vegetable: '蔬菜',
  side: '小菜',
  soup: '汤/小菜'
}

const preferenceLabels: Record<FamilyPreference, string> = {
  favorite: '喜欢',
  accepted: '可以吃',
  occasional: '偶尔吃'
}

export function escapeHtml(value: unknown): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function getMealTemplate(state: MealState, mealType: MealType) {
  const defaultTemplateId = state.profile.defaultTemplateByMeal?.[mealType]
  return (
    state.templates.find((template) => template.id === defaultTemplateId && template.mealTypes.includes(mealType)) ||
    state.templates.find((template) => template.mealTypes.includes(mealType))
  )
}

function renderShell(content: string): string {
  return `<div class="screen-inner">${content}</div>`
}

function renderToday(state: MealState): string {
  return renderShell(`
    <header class="screen-head">
      <p class="eyebrow">智能饭票抽签机</p>
      <h1>今天先解决哪一餐？</h1>
      <p class="subtitle">先选早餐、午餐或晚餐，再抽这一餐的饭票。</p>
    </header>
    <div class="meal-grid">
      ${state.profile.enabledMeals
        .map((mealType) => {
          const template = getMealTemplate(state, mealType)
          const action =
            state.status[mealType] === 'confirmed'
              ? '已定'
              : state.tickets[mealType]
                ? '看这餐'
                : `选${mealLabels[mealType]}`
          return `
            <button class="meal-card ${mealType}" data-action="selectMeal" data-meal-type="${mealType}">
              <span class="meal-symbol">${mealLabels[mealType].slice(0, 1)}</span>
              <span class="meal-copy">
                <strong>${mealLabels[mealType]}</strong>
                <span>${template?.name || '默认模板'} · ${template?.maxMinutes || state.profile.defaultMaxMinutesByMeal[mealType]} 分钟内</span>
                <span>状态：${statusLabels[state.status[mealType]]}</span>
              </span>
              <span class="meal-action">${action}</span>
            </button>
          `
        })
        .join('')}
    </div>
    <div class="home-tools">
      <button class="text-action" data-action="openFamilyFoods">家庭常吃</button>
      <button class="text-action" data-action="openConfig">调整偏好</button>
    </div>
  `)
}

function renderMealContext(state: MealState): string {
  const mealType = state.selectedMeal!
  const template = getMealTemplate(state, mealType)!
  return renderShell(`
    <div class="top-actions">
      <button class="back-button" data-action="home">返回今日页</button>
      <span class="meal-kicker">${mealLabels[mealType]} · ${template.maxMinutes} 分钟内</span>
    </div>
    <header class="screen-head">
      <h1>${mealLabels[mealType]}</h1>
      <p class="subtitle">先看这餐的默认结构，再决定要不要抽这餐。</p>
    </header>
    <section class="ticket-card tilted">
      <h2>${escapeHtml(template.name)}</h2>
      <p class="subtitle">这只是当前餐次的模板，不会同时生成其他餐。</p>
      <div class="slot-list">
        ${template.slots
          .map(
            (slot) => `
              <div class="slot-row">
                <span class="slot-icon">${escapeHtml(slot.label.slice(0, 1))}</span>
                <span>
                  <span class="slot-role">${escapeHtml(slot.label)}</span>
                  <strong>${slot.required ? '必选' : '可选'}</strong>
                </span>
              </div>
            `
          )
          .join('')}
      </div>
      <button class="primary-action big-action" data-action="drawMeal">抽${mealLabels[mealType]}</button>
    </section>
  `)
}

function renderTicket(state: MealState): string {
  const mealType = state.selectedMeal!
  const ticket = state.tickets[mealType]!
  return renderShell(`
    <div class="top-actions">
      <button class="back-button" data-action="home">返回今日页</button>
      <button class="text-action" data-action="showContext">查看${mealLabels[mealType]}模板</button>
    </div>
    <header class="screen-head">
      <h1>今日${mealLabels[mealType]}</h1>
      <p class="subtitle">${escapeHtml(ticket.title)} · 预计 ${ticket.estimatedMinutes} 分钟</p>
    </header>
    <section class="ticket-card">
      <h2>${escapeHtml(ticket.title)}</h2>
      <p class="subtitle">这张饭票只属于当前这餐。</p>
      <div class="slot-list">
        ${ticket.dishes
          .map(
            (dish) => `
              <div class="slot-row">
                <span class="slot-icon">${escapeHtml(dish.slotLabel.slice(0, 1))}</span>
                <span>
                  <span class="slot-role">${escapeHtml(dish.slotLabel)}</span>
                  <strong>${escapeHtml(dish.recipeName)}</strong>
                </span>
                <button class="change-action" data-action="replaceSlot" data-slot-id="${escapeHtml(dish.slotId)}">换这个</button>
              </div>
            `
          )
          .join('')}
      </div>
      <div class="reason-row">
        ${ticket.reasons.map((reason) => `<span>${escapeHtml(reason)}</span>`).join('')}
      </div>
      <div class="ticket-actions">
        <button class="primary-action" data-action="confirmMeal">就做这餐</button>
        <button class="secondary-action" data-action="rerollMeal">换${mealLabels[mealType]}</button>
      </div>
    </section>
  `)
}

function renderConfirmed(state: MealState): string {
  const mealType = state.selectedMeal!
  const ticket = state.tickets[mealType]!
  return renderShell(`
    <div class="top-actions">
      <span class="meal-kicker">${mealLabels[mealType]} · 已确认</span>
    </div>
    <header class="screen-head">
      <h1>这餐定了</h1>
      <p class="subtitle">今日${mealLabels[mealType]}已经确认，可以回到今日页继续处理其他餐。</p>
    </header>
    <section class="ticket-card">
      <h2>${escapeHtml(ticket.title)}</h2>
      <div class="slot-list">
        ${ticket.dishes
          .map(
            (dish) => `
              <div class="slot-row locked">
                <span class="slot-icon">${escapeHtml(dish.slotLabel.slice(0, 1))}</span>
                <span>
                  <span class="slot-role">${escapeHtml(dish.slotLabel)}</span>
                  <strong>${escapeHtml(dish.recipeName)}</strong>
                </span>
              </div>
            `
          )
          .join('')}
      </div>
      <div class="ticket-actions">
        <button class="primary-action" data-action="home">返回今日页</button>
      </div>
    </section>
  `)
}

function renderMealError(state: MealState): string {
  return renderShell(`
    <div class="top-actions">
      <button class="back-button" data-action="home">返回今日页</button>
    </div>
    <header class="screen-head">
      <h1>这餐暂时抽不出来</h1>
      <p class="subtitle">${escapeHtml(state.errorMessage || '可选饭票太少了。你可以放宽时间或调整忌口。')}</p>
    </header>
    <section class="ticket-card">
      <h2>换个口子再抽</h2>
      <p class="subtitle">通常是时间太短、忌口太多，或当前菜谱池不够。先调整偏好，再回来抽这一餐。</p>
      <div class="ticket-actions">
        <button class="primary-action" data-action="openConfig">调整偏好</button>
        <button class="secondary-action" data-action="home">返回今日页</button>
      </div>
    </section>
  `)
}

function renderConfig(state: MealState): string {
  return renderShell(`
    <div class="top-actions">
      <button class="back-button" data-action="home">返回今日页</button>
    </div>
    <header class="screen-head">
      <h1>偏好配置</h1>
      <p class="subtitle">预设选项 + 其他输入，所有配置都先尽量选择，不合适再填写其他。</p>
    </header>
    <form class="config-form" data-config-form>
      <section class="ticket-card config-section">
        <h2>要解决的餐次</h2>
        <div class="choice-grid">
          ${Object.entries(mealLabels)
            .map(
              ([mealType, label]) => `
                <label class="choice-chip">
                  <input type="checkbox" name="enabledMeals" value="${mealType}" ${state.profile.enabledMeals.includes(mealType as MealType) ? 'checked' : ''}>
                  <span>${label}</span>
                </label>
              `
            )
            .join('')}
        </div>
      </section>
      <section class="ticket-card config-section">
        <h2>做饭时间</h2>
        <div class="time-grid">
          ${Object.entries(mealLabels)
            .map(
              ([mealType, label]) => `
                <label>
                  <span>${label}</span>
                  <input type="number" name="time-${mealType}" min="5" max="90" value="${state.profile.defaultMaxMinutesByMeal[mealType as MealType]}">
                </label>
              `
            )
            .join('')}
        </div>
      </section>
      <section class="ticket-card config-section">
        <h2>忌口和过敏</h2>
        <div class="choice-grid">
          ${['鸡蛋', '牛奶', '虾', '大豆']
            .map(
              (item) => `
                <label class="choice-chip">
                  <input type="checkbox" name="allergies" value="${item}" ${state.profile.allergies.includes(item) ? 'checked' : ''}>
                  <span>${item}</span>
                </label>
              `
            )
            .join('')}
        </div>
        <label class="other-input">
          <span>其他</span>
          <input type="text" name="avoidOther" value="${escapeHtml(state.profile.otherInputs[0]?.text || '')}" placeholder="例如：不要太油">
        </label>
      </section>
      <section class="ticket-card config-section">
        <h2>家庭餐型</h2>
        <div class="template-grid">
          ${Object.entries(mealLabels)
            .map(
              ([mealType, label]) => `
                <label>
                  <span>${label}</span>
                  <select name="template-${mealType}">
                    ${state.templates
                      .filter((template) => template.mealTypes.includes(mealType as MealType))
                      .map(
                        (template) => `
                          <option value="${escapeHtml(template.id)}" ${getMealTemplate(state, mealType as MealType)?.id === template.id ? 'selected' : ''}>
                            ${escapeHtml(template.name)}
                          </option>
                        `
                      )
                      .join('')}
                    <option value="other" disabled>其他</option>
                  </select>
                </label>
              `
            )
            .join('')}
        </div>
      </section>
      <button type="button" class="primary-action big-action" data-action="saveProfileForm">保存配置</button>
    </form>
  `)
}

function renderFamilyFoods(state: MealState): string {
  const familyRecipes = state.recipes.filter((recipe) => recipe.source === 'family')
  return renderShell(`
    <div class="top-actions">
      <button class="back-button" data-action="home">返回今日页</button>
      <span class="meal-kicker">${familyRecipes.length} 道家庭候选</span>
    </div>
    <header class="screen-head">
      <h1>家庭常吃</h1>
      <p class="subtitle">把孩子愿意吃、你也愿意做的菜放进来。</p>
    </header>
    <section class="family-food-section">
      <h2>已经收进来的菜</h2>
      <div class="family-food-list">
        ${
          familyRecipes.length
            ? familyRecipes
                .map(
                  (recipe) => `
                    <article class="family-food-row ${recipe.enabled === false ? 'is-paused' : ''}">
                      <div>
                        <strong>${escapeHtml(recipe.name)}</strong>
                        <p class="family-food-meta">
                          ${recipe.mealTypes.map((meal) => mealLabels[meal]).join(' / ')} ·
                          ${recipe.slotRoles.map((role) => slotRoleLabels[role]).join(' / ')} ·
                          ${recipe.minutes} 分钟 ·
                          ${preferenceLabels[recipe.preference || 'accepted']}
                        </p>
                      </div>
                      <div class="family-food-actions">
                        <button class="change-action" data-action="toggleFamilyRecipe" data-recipe-id="${escapeHtml(recipe.id)}">
                          ${recipe.enabled === false ? '启用' : '暂停'}
                        </button>
                        <button class="delete-action" data-action="deleteFamilyRecipe" data-recipe-id="${escapeHtml(recipe.id)}">删除</button>
                      </div>
                    </article>
                  `
                )
                .join('')
            : '<p class="empty-copy">还没有家庭候选，先加一道最常做的菜。</p>'
        }
      </div>
    </section>
    <form class="ticket-card family-food-form" data-family-food-form>
      <h2>添加一道菜</h2>
      <label class="form-field full-field">
        <span>菜名</span>
        <input type="text" name="familyFoodName" placeholder="例如：家里的番茄炒蛋" required maxlength="30">
      </label>
      <fieldset class="form-field full-field">
        <legend>适用餐次</legend>
        <div class="choice-grid compact-choices">
          ${Object.entries(mealLabels)
            .map(
              ([mealType, label]) => `
                <label class="choice-chip">
                  <input type="checkbox" name="familyMealTypes" value="${mealType}" ${mealType === 'dinner' ? 'checked' : ''}>
                  <span>${label}</span>
                </label>
              `
            )
            .join('')}
        </div>
      </fieldset>
      <div class="family-form-grid">
        <label class="form-field">
          <span>属于哪一类</span>
          <select name="familySlotRole">
            ${Object.entries(slotRoleLabels)
              .map(([value, label]) => `<option value="${value}">${label}</option>`)
              .join('')}
          </select>
        </label>
        <label class="form-field">
          <span>大约多久</span>
          <select name="familyMinutes">
            ${[5, 10, 15, 20, 30, 45].map((minutes) => `<option value="${minutes}" ${minutes === 15 ? 'selected' : ''}>${minutes} 分钟</option>`).join('')}
          </select>
        </label>
        <label class="form-field">
          <span>孩子接受度</span>
          <select name="familyPreference">
            <option value="favorite">喜欢</option>
            <option value="accepted">可以吃</option>
            <option value="occasional">偶尔吃</option>
          </select>
        </label>
      </div>
      <fieldset class="form-field full-field">
        <legend>含有这些常见过敏原（选填）</legend>
        <div class="choice-grid compact-choices">
          ${['鸡蛋', '牛奶', '虾', '大豆']
            .map(
              (allergen) => `
                <label class="choice-chip">
                  <input type="checkbox" name="familyAllergens" value="${allergen}">
                  <span>${allergen}</span>
                </label>
              `
            )
            .join('')}
        </div>
      </fieldset>
      <button type="button" class="primary-action big-action" data-action="saveFamilyFoodForm">加入家庭常吃</button>
    </form>
  `)
}

function readProfileForm(root: HTMLElement, state: MealState) {
  const form = root.querySelector('[data-config-form]') as HTMLFormElement
  const enabledMeals = [...form.querySelectorAll('input[name="enabledMeals"]:checked')].map((input) => (input as HTMLInputElement).value) as MealType[]
  const allergies = [...form.querySelectorAll('input[name="allergies"]:checked')].map((input) => (input as HTMLInputElement).value)
  const otherText = (form.querySelector('input[name="avoidOther"]') as HTMLInputElement).value.trim()
  return {
    ...state.profile,
    enabledMeals: enabledMeals.length ? enabledMeals : state.profile.enabledMeals,
    allergies,
    defaultMaxMinutesByMeal: {
      breakfast: Number((form.querySelector('input[name="time-breakfast"]') as HTMLInputElement).value),
      lunch: Number((form.querySelector('input[name="time-lunch"]') as HTMLInputElement).value),
      dinner: Number((form.querySelector('input[name="time-dinner"]') as HTMLInputElement).value)
    },
    defaultTemplateByMeal: {
      breakfast: (form.querySelector('select[name="template-breakfast"]') as HTMLSelectElement).value,
      lunch: (form.querySelector('select[name="template-lunch"]') as HTMLSelectElement).value,
      dinner: (form.querySelector('select[name="template-dinner"]') as HTMLSelectElement).value
    },
    otherInputs: otherText ? [{ field: 'avoidItems', text: otherText, normalizedTags: [] }] : []
  }
}

export function renderApp(state: MealState): string {
  if (state.page === 'mealContext') return renderMealContext(state)
  if (state.page === 'mealTicket') return renderTicket(state)
  if (state.page === 'mealConfirmed') return renderConfirmed(state)
  if (state.page === 'config') return renderConfig(state)
  if (state.page === 'familyFoods') return renderFamilyFoods(state)
  if (state.page === 'mealError') return renderMealError(state)
  return renderToday(state)
}

export type Dispatch = (state: MealState, action: Action) => MealState
export type SaveState = (state: MealState) => void

export function bindApp(
  root: HTMLElement,
  initialState: MealState,
  dispatch: Dispatch,
  save: SaveState
): () => MealState {
  let state = initialState
  function render() {
    root.innerHTML = renderApp(state)
  }
  root.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement).closest('[data-action]') as HTMLElement | null
    if (!target) return
    const action = target.dataset.action
    if (action === 'selectMeal')
      state = dispatch(state, { type: 'selectMeal', mealType: target.dataset.mealType as MealType })
    if (action === 'home') state = dispatch(state, { type: 'home' })
    if (action === 'showContext') state = dispatch(state, { type: 'showContext' })
    if (action === 'drawMeal') state = dispatch(state, { type: 'drawMeal' })
    if (action === 'rerollMeal') state = dispatch(state, { type: 'rerollMeal' })
    if (action === 'replaceSlot')
      state = dispatch(state, { type: 'replaceSlot', slotId: target.dataset.slotId as string })
    if (action === 'confirmMeal') state = dispatch(state, { type: 'confirmMeal' })
    if (action === 'openConfig') state = dispatch(state, { type: 'openConfig' })
    if (action === 'openFamilyFoods') state = dispatch(state, { type: 'openFamilyFoods' })
    if (action === 'toggleFamilyRecipe')
      state = dispatch(state, { type: 'toggleFamilyRecipe', recipeId: target.dataset.recipeId as string })
    if (action === 'deleteFamilyRecipe')
      state = dispatch(state, { type: 'deleteFamilyRecipe', recipeId: target.dataset.recipeId as string })
    if (action === 'saveProfileForm')
      state = dispatch(state, { type: 'saveProfile', profile: readProfileForm(root, state) })
    save(state)
    render()
  })
  render()
  return () => state
}
