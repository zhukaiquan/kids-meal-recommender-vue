export const EVENTS_STORAGE_KEY = "meal-ticket-v1-events";

export function createAnalyticsEvent(type, payload = {}, timestamp = new Date().toISOString()) {
  return {
    type,
    payload,
    timestamp
  };
}

export function appendEvent(events, type, payload = {}, timestamp = new Date().toISOString()) {
  return [...events, createAnalyticsEvent(type, payload, timestamp)];
}

export function loadEvents(storage = globalThis.localStorage) {
  try {
    return JSON.parse(storage?.getItem(EVENTS_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveEvents(events, storage = globalThis.localStorage) {
  storage?.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
  return events;
}
