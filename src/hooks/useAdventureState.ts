import { useMemo, useSyncExternalStore } from 'react'
import {
  getProgressSummary,
  getServerState,
  getState,
  subscribe,
  type AdventureState,
} from '@/lib/storage'

/** Single subscription shared by settings, progress and every collection. */
export function useAdventureState(): AdventureState {
  return useSyncExternalStore(subscribe, getState, getServerState)
}

export function useProgressSummary() {
  const state = useAdventureState()
  return useMemo(() => getProgressSummary(state), [state])
}

export function useSettings() {
  return useAdventureState().settings
}
