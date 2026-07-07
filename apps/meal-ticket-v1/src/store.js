import { createInitialState } from "./app-state.js";
import { saveEvents } from "./analytics.js";

export const STATE_STORAGE_KEY = "meal-ticket-v1-state";

export function safeParseState(rawValue, date = new Date().toISOString().slice(0, 10)) {
  if (!rawValue) return createInitialState(date);
  try {
    const parsed = JSON.parse(rawValue);
    return {
      ...createInitialState(date),
      ...parsed
    };
  } catch {
    return createInitialState(date);
  }
}

export function loadState(storage = globalThis.localStorage, date = new Date().toISOString().slice(0, 10)) {
  return safeParseState(storage?.getItem(STATE_STORAGE_KEY), date);
}

export function saveState(state, storage = globalThis.localStorage) {
  storage?.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  saveEvents(state.events || [], storage);
  return state;
}
