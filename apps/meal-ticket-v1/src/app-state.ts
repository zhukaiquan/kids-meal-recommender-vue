import { defaultProfile, recipes, templates } from './seed-data'
import { generateMealTicket, NoMealTicketCandidatesError, replaceTicketSlot, rerollMealTicket, toHistoryRecord } from './domain'
import { appendEvent } from './analytics'
import { toLocalDateKey } from './date'
import type { Action, FeedbackEvent, MealState, MealType, Profile, Recipe, Template } from './types'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function emptyStatus() {
  return {
    breakfast: 'pending' as const,
    lunch: 'pending' as const,
    dinner: 'pending' as const
  }
}

function emptyTickets() {
  return {
    breakfast: null,
    lunch: null,
    dinner: null
  }
}

export function createInitialState(date = toLocalDateKey()): MealState {
  return {
    date,
    openedAt: `${date}T00:00:00.000Z`,
    page: 'chooseMeal',
    selectedMeal: null,
    profile: clone(defaultProfile),
    templates: clone(templates),
    recipes: clone(recipes),
    status: emptyStatus(),
    tickets: emptyTickets(),
    history: [],
    feedbackEvents: [],
    events: []
  }
}

function withEvent(state: MealState, type: string, payload: Record<string, unknown> = {}, timestamp?: string): MealState {
  return {
    ...state,
    events: appendEvent(state.events, type, payload, timestamp)
  }
}

function getSelectedMeal(state: MealState): MealType {
  if (!state.selectedMeal) throw new Error('No meal selected')
  return state.selectedMeal
}

function generateInput(state: MealState, mealType: MealType, extra: Partial<Parameters<typeof generateMealTicket>[0]> = {}) {
  return {
    date: state.date,
    mealType,
    profile: state.profile,
    templates: state.templates,
    recipes: state.recipes,
    history: state.history,
    feedbackEvents: state.feedbackEvents,
    ...extra
  }
}

function toMealErrorState(state: MealState, error: unknown): MealState {
  const message =
    error instanceof NoMealTicketCandidatesError
      ? '可选饭票太少了。已优先避开忌口和过敏，你可以放宽时间或补充菜谱。'
      : '这张饭票暂时生成失败了。你可以返回今日页再试一次。'
  return {
    ...state,
    page: 'mealError',
    errorMessage: message
  }
}

function normalizeProfile(profile: Profile, state: MealState): Profile {
  const defaultTemplateByMeal = { ...profile.defaultTemplateByMeal }
  for (const mealType of ['breakfast', 'lunch', 'dinner'] as MealType[]) {
    const selectedTemplateId = defaultTemplateByMeal[mealType]
    const isValid = state.templates.some((template) => template.id === selectedTemplateId && template.mealTypes.includes(mealType))
    if (!isValid) {
      defaultTemplateByMeal[mealType] =
        state.profile.defaultTemplateByMeal?.[mealType] || defaultProfile.defaultTemplateByMeal[mealType]
    }
  }
  return {
    ...profile,
    defaultTemplateByMeal
  }
}

export function dispatchAction(state: MealState, action: Action): MealState {
  if (action.type === 'selectMeal') {
    const ticket = state.tickets[action.mealType]
    const page =
      state.status[action.mealType] === 'confirmed' && ticket
        ? 'mealConfirmed'
        : ticket
          ? 'mealTicket'
          : 'mealContext'
    return withEvent(
      {
        ...state,
        page,
        selectedMeal: action.mealType
      },
      'meal_selected',
      { mealType: action.mealType }
    )
  }

  if (action.type === 'home') {
    return {
      ...state,
      page: 'chooseMeal',
      selectedMeal: null
    }
  }

  if (action.type === 'showContext') {
    return {
      ...state,
      page: 'mealContext'
    }
  }

  if (action.type === 'drawMeal') {
    const mealType = getSelectedMeal(state)
    try {
      const ticket = generateMealTicket(generateInput(state, mealType))
      return withEvent(
        {
          ...state,
          page: 'mealTicket',
          status: {
            ...state.status,
            [mealType]: 'generated'
          },
          tickets: {
            ...state.tickets,
            [mealType]: ticket
          }
        },
        'meal_generated',
        { mealType, templateId: ticket.templateId, ticketId: ticket.id }
      )
    } catch (error) {
      return toMealErrorState(state, error)
    }
  }

  if (action.type === 'rerollMeal') {
    const mealType = getSelectedMeal(state)
    const previousTicket = state.tickets[mealType]
    if (!previousTicket) return state
    let ticket
    try {
      ticket = rerollMealTicket(generateInput(state, mealType, { previousTicket }))
    } catch (error) {
      return toMealErrorState(state, error)
    }
    return withEvent(
      {
        ...state,
        page: 'mealTicket',
        status: {
          ...state.status,
          [mealType]: 'generated'
        },
        tickets: {
          ...state.tickets,
          [mealType]: ticket
        },
        feedbackEvents: [
          ...state.feedbackEvents,
          ...previousTicket.dishes.map(
            (dish) =>
              ({
                date: state.date,
                mealType,
                ticketId: previousTicket.id,
                type: 'meal_rerolled',
                recipeId: dish.recipeId
              }) as FeedbackEvent
          )
        ]
      },
      'meal_rerolled',
      { mealType, ticketId: ticket.id, rerollCount: ticket.generationMeta.rerollCount }
    )
  }

  if (action.type === 'replaceSlot') {
    const mealType = getSelectedMeal(state)
    const currentTicket = state.tickets[mealType]
    if (!currentTicket) return state
    let ticket
    try {
      ticket = replaceTicketSlot(generateInput(state, mealType, { ticket: currentTicket, slotId: action.slotId }))
    } catch (error) {
      return toMealErrorState(state, error)
    }
    const oldDish = currentTicket.dishes.find((dish) => dish.slotId === action.slotId)
    return withEvent(
      {
        ...state,
        page: 'mealTicket',
        status: {
          ...state.status,
          [mealType]: 'generated'
        },
        tickets: {
          ...state.tickets,
          [mealType]: ticket
        },
        feedbackEvents: [
          ...state.feedbackEvents,
          {
            date: state.date,
            mealType,
            ticketId: currentTicket.id,
            type: 'slot_replaced',
            slotId: action.slotId,
            recipeId: oldDish?.recipeId
          } as FeedbackEvent
        ]
      },
      'slot_replaced',
      { mealType, ticketId: ticket.id, slotId: action.slotId }
    )
  }

  if (action.type === 'confirmMeal') {
    const mealType = getSelectedMeal(state)
    const ticket = state.tickets[mealType]
    if (!ticket) return state
    const confirmedAt = action.now || new Date().toISOString()
    const timeToConfirm = Math.max(0, Math.round((Date.parse(confirmedAt) - Date.parse(state.openedAt)) / 1000))
    const confirmedTicket = { ...ticket, status: 'confirmed' as const }
    return withEvent(
      {
        ...state,
        page: 'mealConfirmed',
        status: {
          ...state.status,
          [mealType]: 'confirmed'
        },
        tickets: {
          ...state.tickets,
          [mealType]: confirmedTicket
        },
        history: [...state.history, toHistoryRecord(confirmedTicket, confirmedAt)]
      },
      'meal_confirmed',
      { mealType, ticketId: confirmedTicket.id, timeToConfirm },
      confirmedAt
    )
  }

  if (action.type === 'openConfig') {
    return {
      ...state,
      page: 'config'
    }
  }

  if (action.type === 'openFamilyFoods') {
    return {
      ...state,
      page: 'familyFoods'
    }
  }

  if (action.type === 'saveProfile') {
    return {
      ...state,
      page: 'chooseMeal',
      profile: clone(normalizeProfile(action.profile, state))
    }
  }

  if (action.type === 'saveTemplate') {
    return {
      ...state,
      page: 'chooseMeal',
      templates: state.templates.map((template: Template) =>
        template.id === action.template.id ? clone(action.template) : template
      )
    }
  }

  if (action.type === 'saveFamilyRecipe') {
    const recipe: Recipe = {
      ...clone(action.recipe),
      source: 'family',
      enabled: action.recipe.enabled ?? true
    }
    const exists = state.recipes.some((item) => item.id === recipe.id)
    return withEvent(
      {
        ...state,
        page: 'familyFoods',
        recipes: exists
          ? state.recipes.map((item) => (item.id === recipe.id ? recipe : item))
          : [...state.recipes, recipe]
      },
      'family_recipe_saved',
      { recipeId: recipe.id, mealTypes: recipe.mealTypes, slotRoles: recipe.slotRoles }
    )
  }

  if (action.type === 'toggleFamilyRecipe') {
    const recipe = state.recipes.find((item) => item.id === action.recipeId && item.source === 'family')
    if (!recipe) return state
    const enabled = recipe.enabled === false
    return withEvent(
      {
        ...state,
        page: 'familyFoods',
        recipes: state.recipes.map((item) => (item.id === action.recipeId ? { ...item, enabled } : item))
      },
      'family_recipe_toggled',
      { recipeId: action.recipeId, enabled }
    )
  }

  if (action.type === 'deleteFamilyRecipe') {
    const recipe = state.recipes.find((item) => item.id === action.recipeId && item.source === 'family')
    if (!recipe) return state
    return withEvent(
      {
        ...state,
        page: 'familyFoods',
        recipes: state.recipes.filter((item) => item.id !== action.recipeId)
      },
      'family_recipe_deleted',
      { recipeId: action.recipeId }
    )
  }

  return state
}
