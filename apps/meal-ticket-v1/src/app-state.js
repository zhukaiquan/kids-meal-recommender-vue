import { defaultProfile, recipes, templates } from "./seed-data.js";
import { generateMealTicket, NoMealTicketCandidatesError, replaceTicketSlot, rerollMealTicket, toHistoryRecord } from "./domain.js";
import { appendEvent } from "./analytics.js";

function clone(value) {
  return structuredClone(value);
}

function emptyStatus() {
  return {
    breakfast: "pending",
    lunch: "pending",
    dinner: "pending"
  };
}

function emptyTickets() {
  return {
    breakfast: null,
    lunch: null,
    dinner: null
  };
}

export function createInitialState(date = new Date().toISOString().slice(0, 10)) {
  return {
    date,
    openedAt: `${date}T00:00:00.000Z`,
    page: "chooseMeal",
    selectedMeal: null,
    profile: clone(defaultProfile),
    templates: clone(templates),
    recipes: clone(recipes),
    status: emptyStatus(),
    tickets: emptyTickets(),
    history: [],
    feedbackEvents: [],
    events: []
  };
}

function withEvent(state, type, payload = {}, timestamp) {
  return {
    ...state,
    events: appendEvent(state.events, type, payload, timestamp)
  };
}

function getSelectedMeal(state) {
  if (!state.selectedMeal) throw new Error("No meal selected");
  return state.selectedMeal;
}

function generateInput(state, mealType, extra = {}) {
  return {
    date: state.date,
    mealType,
    profile: state.profile,
    templates: state.templates,
    recipes: state.recipes,
    history: state.history,
    feedbackEvents: state.feedbackEvents,
    ...extra
  };
}

function toMealErrorState(state, error) {
  const message =
    error instanceof NoMealTicketCandidatesError
      ? "可选饭票太少了。已优先避开忌口和过敏，你可以放宽时间或补充菜谱。"
      : "这张饭票暂时生成失败了。你可以返回今日页再试一次。";
  return {
    ...state,
    page: "mealError",
    errorMessage: message
  };
}

function normalizeProfile(profile, state) {
  const defaultTemplateByMeal = { ...profile.defaultTemplateByMeal };
  for (const mealType of ["breakfast", "lunch", "dinner"]) {
    const selectedTemplateId = defaultTemplateByMeal[mealType];
    const isValid = state.templates.some((template) => template.id === selectedTemplateId && template.mealTypes.includes(mealType));
    if (!isValid) {
      defaultTemplateByMeal[mealType] = state.profile.defaultTemplateByMeal?.[mealType] || defaultProfile.defaultTemplateByMeal[mealType];
    }
  }
  return {
    ...profile,
    defaultTemplateByMeal
  };
}

export function dispatchAction(state, action) {
  if (action.type === "selectMeal") {
    const ticket = state.tickets[action.mealType];
    const page = state.status[action.mealType] === "confirmed" && ticket ? "mealConfirmed" : ticket ? "mealTicket" : "mealContext";
    return withEvent(
      {
        ...state,
        page,
        selectedMeal: action.mealType
      },
      "meal_selected",
      { mealType: action.mealType }
    );
  }

  if (action.type === "home") {
    return {
      ...state,
      page: "chooseMeal",
      selectedMeal: null
    };
  }

  if (action.type === "showContext") {
    return {
      ...state,
      page: "mealContext"
    };
  }

  if (action.type === "drawMeal") {
    const mealType = getSelectedMeal(state);
    try {
      const ticket = generateMealTicket(generateInput(state, mealType));
      return withEvent(
        {
          ...state,
          page: "mealTicket",
          status: {
            ...state.status,
            [mealType]: "generated"
          },
          tickets: {
            ...state.tickets,
            [mealType]: ticket
          }
        },
        "meal_generated",
        { mealType, templateId: ticket.templateId, ticketId: ticket.id }
      );
    } catch (error) {
      return toMealErrorState(state, error);
    }
  }

  if (action.type === "rerollMeal") {
    const mealType = getSelectedMeal(state);
    const previousTicket = state.tickets[mealType];
    let ticket;
    try {
      ticket = rerollMealTicket(generateInput(state, mealType, { previousTicket }));
    } catch (error) {
      return toMealErrorState(state, error);
    }
    return withEvent(
      {
        ...state,
        page: "mealTicket",
        status: {
          ...state.status,
          [mealType]: "generated"
        },
        tickets: {
          ...state.tickets,
          [mealType]: ticket
        },
        feedbackEvents: [
          ...state.feedbackEvents,
          { date: state.date, mealType, ticketId: previousTicket.id, type: "meal_rerolled" }
        ]
      },
      "meal_rerolled",
      { mealType, ticketId: ticket.id, rerollCount: ticket.generationMeta.rerollCount }
    );
  }

  if (action.type === "replaceSlot") {
    const mealType = getSelectedMeal(state);
    let ticket;
    try {
      ticket = replaceTicketSlot(generateInput(state, mealType, { ticket: state.tickets[mealType], slotId: action.slotId }));
    } catch (error) {
      return toMealErrorState(state, error);
    }
    const oldDish = state.tickets[mealType].dishes.find((dish) => dish.slotId === action.slotId);
    return withEvent(
      {
        ...state,
        page: "mealTicket",
        status: {
          ...state.status,
          [mealType]: "generated"
        },
        tickets: {
          ...state.tickets,
          [mealType]: ticket
        },
        feedbackEvents: [
          ...state.feedbackEvents,
          { date: state.date, mealType, ticketId: state.tickets[mealType].id, type: "slot_replaced", slotId: action.slotId, recipeId: oldDish?.recipeId }
        ]
      },
      "slot_replaced",
      { mealType, ticketId: ticket.id, slotId: action.slotId }
    );
  }

  if (action.type === "confirmMeal") {
    const mealType = getSelectedMeal(state);
    const ticket = {
      ...state.tickets[mealType],
      status: "confirmed"
    };
    const confirmedAt = action.now || new Date().toISOString();
    const timeToConfirm = Math.max(0, Math.round((Date.parse(confirmedAt) - Date.parse(state.openedAt)) / 1000));
    return withEvent(
      {
        ...state,
        page: "mealConfirmed",
        status: {
          ...state.status,
          [mealType]: "confirmed"
        },
        tickets: {
          ...state.tickets,
          [mealType]: ticket
        },
        history: [...state.history, toHistoryRecord(ticket, confirmedAt)]
      },
      "meal_confirmed",
      { mealType, ticketId: ticket.id, timeToConfirm },
      confirmedAt
    );
  }

  if (action.type === "openConfig") {
    return {
      ...state,
      page: "config"
    };
  }

  if (action.type === "saveProfile") {
    return {
      ...state,
      page: "chooseMeal",
      profile: clone(normalizeProfile(action.profile, state))
    };
  }

  if (action.type === "saveTemplate") {
    return {
      ...state,
      page: "chooseMeal",
      templates: state.templates.map((template) => (template.id === action.template.id ? clone(action.template) : template))
    };
  }

  return state;
}
