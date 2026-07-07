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
