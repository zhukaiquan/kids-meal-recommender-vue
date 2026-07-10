export type MealType = 'breakfast' | 'lunch' | 'dinner'

export type Page =
  | 'chooseMeal'
  | 'mealContext'
  | 'mealTicket'
  | 'mealConfirmed'
  | 'mealError'
  | 'config'
  | 'familyFoods'

export type SlotRole = 'staple' | 'main' | 'pairing' | 'vegetable' | 'side' | 'soup'

export type MealStatus = 'pending' | 'generated' | 'confirmed'

export type FamilyPreference = 'favorite' | 'accepted' | 'occasional'

export interface MealTypeInfo {
  key: MealType
  label: string
  symbol: string
}

export interface Slot {
  id: string
  role: SlotRole
  label: string
  required: boolean
}

export interface Template {
  id: string
  name: string
  mealTypes: MealType[]
  maxMinutes: number
  slots: Slot[]
  tags: string[]
}

export interface Recipe {
  id: string
  name: string
  mealTypes: MealType[]
  slotRoles: SlotRole[]
  mainIngredients: string[]
  methods: string[]
  minutes: number
  tasteTags: string[]
  childFriendlyLevel: number
  equipment: string[]
  allergens: string[]
  source?: 'builtin' | 'family'
  preference?: FamilyPreference
  enabled?: boolean
}

export interface Profile {
  childAgeRange: string
  enabledMeals: MealType[]
  frequency: string
  allergies: string[]
  avoidItems: string[]
  defaultMaxMinutesByMeal: Record<MealType, number>
  defaultTemplateByMeal: Record<MealType, string>
  otherInputs: OtherInput[]
}

export interface OtherInput {
  field: string
  text: string
  normalizedTags: string[]
}

export interface Dish {
  slotId: string
  slotLabel: string
  mainIngredients: string[]
  methods: string[]
  recipeId: string
  recipeName: string
}

export interface Ticket {
  id: string
  date: string
  mealType: MealType
  templateId: string
  title: string
  estimatedMinutes: number
  dishes: Dish[]
  reasons: string[]
  status: 'generated' | 'confirmed'
  generationMeta: {
    relaxedSoftRules: string[]
    rerollCount: number
  }
}

export interface HistoryRecord {
  date: string
  mealType: MealType
  ticketId: string
  recipeIds: string[]
  recipeNames: string[]
  mainIngredients: string[]
  methods: string[]
  confirmedAt: string
}

export interface FeedbackEvent {
  date: string
  mealType: MealType
  ticketId: string
  type: 'meal_rerolled' | 'slot_replaced'
  slotId?: string
  recipeId?: string
}

export interface AnalyticsEvent {
  type: string
  payload: Record<string, unknown>
  timestamp: string
}

export interface MealState {
  date: string
  openedAt: string
  page: Page
  selectedMeal: MealType | null
  profile: Profile
  templates: Template[]
  recipes: Recipe[]
  status: Record<MealType, MealStatus>
  tickets: Record<MealType, Ticket | null>
  history: HistoryRecord[]
  feedbackEvents: FeedbackEvent[]
  events: AnalyticsEvent[]
  errorMessage?: string
}

export interface GenerateInput {
  date: string
  mealType: MealType
  profile: Profile
  templates: Template[]
  recipes: Recipe[]
  history: HistoryRecord[]
  feedbackEvents: FeedbackEvent[]
  previousTicket?: Ticket | null
  ticket?: Ticket
  slotId?: string
}

export type Action =
  | { type: 'selectMeal'; mealType: MealType }
  | { type: 'home' }
  | { type: 'showContext' }
  | { type: 'drawMeal' }
  | { type: 'rerollMeal' }
  | { type: 'replaceSlot'; slotId: string }
  | { type: 'confirmMeal'; now?: string }
  | { type: 'openConfig' }
  | { type: 'openFamilyFoods' }
  | { type: 'saveProfile'; profile: Profile }
  | { type: 'saveTemplate'; template: Template }
  | { type: 'saveFamilyRecipe'; recipe: Recipe }
  | { type: 'toggleFamilyRecipe'; recipeId: string }
  | { type: 'deleteFamilyRecipe'; recipeId: string }
