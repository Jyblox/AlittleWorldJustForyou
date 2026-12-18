import { defaultProgress, defaultState, defaultWorld } from './defaults'
import { migrateLegacyState, normalizeState } from './migrations'
import { STORAGE_KEY, STORAGE_VERSION, type AdventureState } from './types'

const SERVER_STATE = defaultState()
const listeners = new Set<() => void>()

let currentState: AdventureState | null = null
let needsConsolidation = false

function persist(state: AdventureState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Private browsing and quota errors must never break the game.
  }
}

function load(): AdventureState {
  if (typeof window === 'undefined') return SERVER_STATE

  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return SERVER_STATE
  }

  let parsed: unknown = null
  if (raw) {
    try {
      parsed = JSON.parse(raw)
    } catch {
      parsed = null
    }
  }

  needsConsolidation = true
  return migrateLegacyState(normalizeState(parsed))
}

/** Stable snapshot for useSyncExternalStore; identical between renders. */
export function getState(): AdventureState {
  if (!currentState) currentState = load()
  return currentState
}

export function getServerState(): AdventureState {
  return SERVER_STATE
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function emit(): void {
  listeners.forEach((listener) => listener())
}

/** Write the migrated record once after hydration so legacy keys are consolidated. */
export function consolidateState(): void {
  if (!needsConsolidation || typeof window === 'undefined') return
  needsConsolidation = false
  persist(getState())
}

export function updateState(
  updater: (state: AdventureState) => AdventureState,
): void {
  const previous = getState()
  const next = updater(previous)
  const merged: AdventureState = {
    ...next,
    version: STORAGE_VERSION,
    progress: { ...previous.progress, ...next.progress },
    settings: { ...previous.settings, ...next.settings },
    world: { ...previous.world, ...next.world },
    updatedAt: Date.now(),
  }

  currentState = merged
  needsConsolidation = false
  persist(merged)
  emit()
}

/** Clears earned progress but keeps the player's chosen theme and preferences. */
export function resetProgress(): void {
  updateState((state) => ({
    ...state,
    progress: defaultProgress(),
    world: defaultWorld(),
  }))
}

export function withId(items: string[], id: string): string[] {
  return items.includes(id) ? items : [...items, id]
}

export function withoutId(items: string[], id: string): string[] {
  return items.includes(id) ? items.filter((item) => item !== id) : items
}

/** Test-only helper to return to an unhydrated module state. */
export function clearStoreCache(): void {
  currentState = null
  needsConsolidation = false
  listeners.clear()
}
