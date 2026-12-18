import { useCallback } from 'react'
import { playChime } from '@/lib/audio'
import { getState, updateState, withId } from '@/lib/storage'
import { useAdventureState } from './useAdventureState'

/** Memories become "discovered" the first time their detail page is opened. */
export function useMemoryCollection() {
  const discovered = useAdventureState().progress.memories

  const discover = useCallback((id: string) => {
    if (getState().progress.memories.includes(id)) return false
    updateState((state) => ({
      ...state,
      progress: {
        ...state.progress,
        memories: withId(state.progress.memories, id),
      },
    }))
    playChime('soft')
    return true
  }, [])

  const isDiscovered = useCallback(
    (id: string) => discovered.includes(id),
    [discovered],
  )

  return { discovered, discover, isDiscovered }
}
