import type {
  Dish,
  FeedbackEvent,
  GenerateInput,
  HistoryRecord,
  MealType,
  Profile,
  Recipe,
  Slot,
  Template,
  Ticket
} from './types'

export class NoMealTicketCandidatesError extends Error {
  details: Record<string, unknown>

  constructor(message: string, details: Record<string, unknown> = {}) {
    super(message)
    this.name = 'NoMealTicketCandidatesError'
    this.details = details
  }
}

const RECENT_HISTORY_DAYS = 7

interface ScoreContext {
  feedbackEvents: FeedbackEvent[]
  maxMinutes: number
  recentIngredients: Set<string>
  recentMethods: Set<string>
  recentNames: Set<string>
  relaxedSoftRules: Set<string>
  template: Template
}

function getMealMaxMinutes(profile: Profile, mealType: MealType, template: Template): number {
  const profileLimit = profile.defaultMaxMinutesByMeal?.[mealType] ?? template.maxMinutes
  return Math.min(profileLimit, template.maxMinutes)
}

function isWithinRecentWindow(targetDate: string, recordDate: string): boolean {
  const target = new Date(`${targetDate}T00:00:00.000Z`).getTime()
  const record = new Date(`${recordDate}T00:00:00.000Z`).getTime()
  const diffDays = (target - record) / 86400000
  return diffDays > 0 && diffDays <= RECENT_HISTORY_DAYS
}

function getRecentHistory(input: GenerateInput): HistoryRecord[] {
  return input.history.filter((record) => {
    return record.mealType === input.mealType && isWithinRecentWindow(input.date, record.date)
  })
}

function getRecentNames(history: HistoryRecord[]): Set<string> {
  return new Set(history.flatMap((record) => record.recipeNames))
}

function getRecentIngredients(history: HistoryRecord[]): Set<string> {
  return new Set(history.flatMap((record) => record.mainIngredients))
}

function getRecentMethods(history: HistoryRecord[]): Set<string> {
  return new Set(history.flatMap((record) => record.methods))
}

function matchesBlockedTerm(recipe: Recipe, terms: string[]): boolean {
  return terms.some((term) => {
    return (
      recipe.name.includes(term) ||
      recipe.allergens.includes(term) ||
      recipe.mainIngredients.some((ingredient) => ingredient.includes(term))
    )
  })
}

interface HardFilterInput {
  input: GenerateInput
  template: Template
  slot: Slot
  previousTicket?: Ticket | null
}

function getHardFilteredCandidates({ input, template, slot, previousTicket }: HardFilterInput): Recipe[] {
  const maxMinutes = getMealMaxMinutes(input.profile, input.mealType, template)
  const blockedTerms = [...(input.profile.allergies || []), ...(input.profile.avoidItems || [])]
  const previousIds = new Set(previousTicket?.dishes.map((dish) => dish.recipeId) || [])
  const candidates = input.recipes.filter((recipe) => {
    return (
      recipe.enabled !== false &&
      recipe.mealTypes.includes(input.mealType) &&
      recipe.slotRoles.includes(slot.role) &&
      recipe.minutes <= maxMinutes &&
      !matchesBlockedTerm(recipe, blockedTerms)
    )
  })
  const withoutPrevious = candidates.filter((recipe) => !previousIds.has(recipe.id))
  return withoutPrevious.length ? withoutPrevious : candidates
}

function excludeRecipeIdsWhenPossible(candidates: Recipe[], blockedIds: Set<string>): Recipe[] {
  const filtered = candidates.filter((recipe) => !blockedIds.has(recipe.id))
  return filtered.length ? filtered : candidates
}

function scoreRecipe(recipe: Recipe, context: ScoreContext): number {
  let score = recipe.childFriendlyLevel * 10
  if (recipe.source === 'family') score += 4
  if (recipe.preference === 'favorite') score += 6
  if (recipe.preference === 'accepted') score += 3
  if (recipe.preference === 'occasional') score += 1
  score += Math.max(0, context.maxMinutes - recipe.minutes) * 0.2
  if (recipe.tasteTags.some((tag) => context.template.tags.includes(tag))) score += 3
  for (const ingredient of recipe.mainIngredients) {
    if (context.recentIngredients.has(ingredient)) score -= 4
  }
  for (const method of recipe.methods) {
    if (context.recentMethods.has(method)) score -= 2
  }
  for (const event of context.feedbackEvents) {
    if (event.recipeId === recipe.id) score -= 8
  }
  return score
}

function chooseRecipe(candidates: Recipe[], context: ScoreContext): Recipe {
  const freshCandidates = candidates.filter((recipe) => !context.recentNames.has(recipe.name))
  const usableCandidates = freshCandidates.length ? freshCandidates : candidates
  if (!freshCandidates.length && candidates.length) {
    context.relaxedSoftRules.add('recent_name_repeat')
  }
  return [...usableCandidates].sort((a, b) => {
    const scoreDiff = scoreRecipe(b, context) - scoreRecipe(a, context)
    return scoreDiff || a.id.localeCompare(b.id)
  })[0]
}

function selectTemplate(input: GenerateInput): Template {
  const candidates = input.templates.filter((template) => template.mealTypes.includes(input.mealType))
  if (!candidates.length) {
    throw new NoMealTicketCandidatesError(`No template for ${input.mealType}`, { mealType: input.mealType })
  }
  const defaultTemplateId = input.profile.defaultTemplateByMeal?.[input.mealType]
  return candidates.find((template) => template.id === defaultTemplateId) || candidates[0]
}

function estimateMinutes(dishes: Dish[], recipes: Recipe[]): number {
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]))
  return Math.max(...dishes.map((dish) => byId.get(dish.recipeId)?.minutes || 0))
}

function buildTitle(mealType: MealType, _template: Template, dishes: Dish[]): string {
  const mealLabel = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' }[mealType]
  const leadDish = dishes[0]?.recipeName || _template.name
  return `${leadDish}${mealLabel}`
}

function buildTicket(
  input: GenerateInput,
  template: Template,
  dishes: Dish[],
  relaxedSoftRules: Set<string>,
  rerollCount: number
): Ticket {
  const estimatedMinutes = estimateMinutes(dishes, input.recipes)
  const recipeIds = dishes.map((dish) => dish.recipeId).join('-')
  return {
    id: `${input.date}-${input.mealType}-${recipeIds}`,
    date: input.date,
    mealType: input.mealType,
    templateId: template.id,
    title: buildTitle(input.mealType, template, dishes),
    estimatedMinutes,
    dishes,
    reasons: [
      template.name,
      `${estimatedMinutes} 分钟内`,
      relaxedSoftRules.size ? '候选较少，已优先避开硬约束' : '尽量避开 7 天重复'
    ],
    status: 'generated',
    generationMeta: {
      relaxedSoftRules: [...relaxedSoftRules],
      rerollCount
    }
  }
}

export function generateMealTicket(input: GenerateInput): Ticket {
  const template = selectTemplate(input)
  const recentHistory = getRecentHistory(input)
  const relaxedSoftRules = new Set<string>()
  const context: ScoreContext = {
    feedbackEvents: input.feedbackEvents || [],
    maxMinutes: getMealMaxMinutes(input.profile, input.mealType, template),
    recentIngredients: getRecentIngredients(recentHistory),
    recentMethods: getRecentMethods(recentHistory),
    recentNames: getRecentNames(recentHistory),
    relaxedSoftRules,
    template
  }
  const selectedRecipeIds = new Set<string>()
  const dishes = template.slots
    .filter((slot) => slot.required)
    .map((slot) => {
      const candidates = excludeRecipeIdsWhenPossible(
        getHardFilteredCandidates({
          input,
          template,
          slot,
          previousTicket: input.previousTicket
        }),
        selectedRecipeIds
      )
      if (!candidates.length) {
        throw new NoMealTicketCandidatesError(`No candidates for ${slot.label}`, {
          mealType: input.mealType,
          slot
        })
      }
      const recipe = chooseRecipe(candidates, context)
      selectedRecipeIds.add(recipe.id)
      return {
        slotId: slot.id,
        slotLabel: slot.label,
        mainIngredients: [...recipe.mainIngredients],
        methods: [...recipe.methods],
        recipeId: recipe.id,
        recipeName: recipe.name
      }
    })
  const rerollCount = input.previousTicket ? input.previousTicket.generationMeta.rerollCount + 1 : 0
  return buildTicket(input, template, dishes, relaxedSoftRules, rerollCount)
}

export function rerollMealTicket(input: GenerateInput): Ticket {
  return generateMealTicket({
    ...input,
    previousTicket: input.previousTicket
  })
}

export function replaceTicketSlot(input: GenerateInput): Ticket {
  const normalizedInput: GenerateInput = { ...input, mealType: input.mealType || input.ticket!.mealType }
  const template =
    normalizedInput.templates.find((item) => item.id === normalizedInput.ticket!.templateId) ||
    selectTemplate(normalizedInput)
  const slot = template.slots.find((item) => item.id === input.slotId)
  if (!slot) {
    throw new NoMealTicketCandidatesError(`Unknown slot ${input.slotId}`, { slotId: input.slotId })
  }
  const currentDish = normalizedInput.ticket!.dishes.find((dish) => dish.slotId === input.slotId)
  const otherDishIds = new Set(
    normalizedInput.ticket!.dishes.filter((dish) => dish.slotId !== input.slotId).map((dish) => dish.recipeId)
  )
  const candidates = excludeRecipeIdsWhenPossible(
    getHardFilteredCandidates({ input: normalizedInput, template, slot }).filter(
      (recipe) => recipe.id !== currentDish?.recipeId
    ),
    otherDishIds
  )
  if (!candidates.length) {
    throw new NoMealTicketCandidatesError(`No replacement candidates for ${slot.label}`, { slot })
  }
  const recentHistory = getRecentHistory(normalizedInput)
  const relaxedSoftRules = new Set<string>(normalizedInput.ticket!.generationMeta.relaxedSoftRules)
  const replacement = chooseRecipe(candidates, {
    feedbackEvents: normalizedInput.feedbackEvents || [],
    maxMinutes: getMealMaxMinutes(normalizedInput.profile, normalizedInput.mealType, template),
    recentIngredients: getRecentIngredients(recentHistory),
    recentMethods: getRecentMethods(recentHistory),
    recentNames: getRecentNames(recentHistory),
    relaxedSoftRules,
    template
  })
  const dishes = normalizedInput.ticket!.dishes.map((dish) => {
    if (dish.slotId !== input.slotId) return dish
    return {
      slotId: dish.slotId,
      slotLabel: dish.slotLabel,
      mainIngredients: [...replacement.mainIngredients],
      methods: [...replacement.methods],
      recipeId: replacement.id,
      recipeName: replacement.name
    }
  })
  return buildTicket(normalizedInput, template, dishes, relaxedSoftRules, normalizedInput.ticket!.generationMeta.rerollCount)
}

export function toHistoryRecord(ticket: Ticket, confirmedAt: string): HistoryRecord {
  return {
    date: ticket.date,
    mealType: ticket.mealType,
    ticketId: ticket.id,
    recipeIds: ticket.dishes.map((dish) => dish.recipeId),
    recipeNames: ticket.dishes.map((dish) => dish.recipeName),
    mainIngredients: ticket.dishes.flatMap((dish) => dish.mainIngredients || []),
    methods: ticket.dishes.flatMap((dish) => dish.methods || []),
    confirmedAt
  }
}
