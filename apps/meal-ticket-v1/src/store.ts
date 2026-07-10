import { get, set } from 'idb-keyval'
import { createInitialState } from './app-state'
import { saveEvents } from './analytics'
import { toLocalDateKey } from './date'
import type { MealState } from './types'

export const STATE_STORAGE_KEY = 'meal-ticket-v1-state'
export const IDB_STATE_KEY = 'meal-ticket-v1-state'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function safeParseState(rawValue: string | null | undefined, date = toLocalDateKey()): MealState {
  const initialState = createInitialState(date)
  if (!rawValue) return initialState
  try {
    const parsed = JSON.parse(rawValue) as Partial<MealState>
    if (parsed.date !== date) {
      return {
        ...initialState,
        profile: parsed.profile ? { ...initialState.profile, ...parsed.profile } : initialState.profile,
        templates: parsed.templates || initialState.templates,
        recipes: parsed.recipes || initialState.recipes,
        history: parsed.history || [],
        feedbackEvents: parsed.feedbackEvents || [],
        events: parsed.events || []
      }
    }
    return {
      ...initialState,
      ...parsed
    } as MealState
  } catch {
    return initialState
  }
}

// Phase 0：保持同步 API，localStorage 作主存储；IndexedDB 作异步镜像，提高容量与可靠性
export function loadState(
  storage: StorageLike = globalThis.localStorage,
  date = toLocalDateKey()
): MealState {
  const rawValue = storage?.getItem(STATE_STORAGE_KEY)
  return safeParseState(rawValue, date)
}

export function saveState(state: MealState, storage: StorageLike = globalThis.localStorage): MealState {
  const serialized = JSON.stringify(state)
  storage?.setItem(STATE_STORAGE_KEY, serialized)
  // 异步镜像到 IndexedDB（fire-and-forget，失败不影响主流程）
  try {
    set(IDB_STATE_KEY, serialized).catch(() => {
      // IndexedDB 异步失败时已有 localStorage 兜底
    })
  } catch {
    // indexedDB 不存在（Node 测试环境）或同步初始化失败，忽略
  }
  // 保持 analytics 事件同步到 localStorage（兼容旧事件读取）
  saveEvents(state.events || [], storage as Storage)
  return state
}

// 异步读取 IndexedDB 镜像（用于未来切换主存储或跨页签同步）
export async function loadStateFromIndexedDB(): Promise<MealState | null> {
  try {
    const value = await get<string>(IDB_STATE_KEY)
    if (value) {
      return safeParseState(value)
    }
  } catch {
    // IndexedDB 不可用
  }
  return null
}
