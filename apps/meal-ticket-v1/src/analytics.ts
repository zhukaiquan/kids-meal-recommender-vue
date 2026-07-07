import type { AnalyticsEvent } from './types'

export const EVENTS_STORAGE_KEY = 'meal-ticket-v1-events'

export function createAnalyticsEvent(
  type: string,
  payload: Record<string, unknown> = {},
  timestamp = new Date().toISOString()
): AnalyticsEvent {
  return {
    type,
    payload,
    timestamp
  }
}

export function appendEvent(
  events: AnalyticsEvent[],
  type: string,
  payload: Record<string, unknown> = {},
  timestamp = new Date().toISOString()
): AnalyticsEvent[] {
  return [...events, createAnalyticsEvent(type, payload, timestamp)]
}

export function loadEvents(storage: Storage = globalThis.localStorage): AnalyticsEvent[] {
  try {
    return JSON.parse(storage?.getItem(EVENTS_STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveEvents(events: AnalyticsEvent[], storage: Storage = globalThis.localStorage): AnalyticsEvent[] {
  storage?.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events))
  return events
}
