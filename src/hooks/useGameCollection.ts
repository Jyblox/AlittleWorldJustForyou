import { useCallback } from 'react'
import { playChime } from '@/lib/audio'
import { getState, updateState, withId } from '@/lib/storage'
import { useAdventureState } from './useAdventureState'

/** Completed mini-games are saved with the rest of the adventure. */
export function useGameCollection() {
  const completed = useAdventureState().progress.games

  const complete = useCallback((id: string) => {
    if (getState().progress.games.includes(id)) return false
    updateState((state) => ({
      ...state,
      progress: {
        ...state.progress,
        games: withId(state.progress.games, id),
      },
    }))
    playChime('complete')
    return true
  }, [])

  const isComplete = useCallback(
    (id: string) => completed.includes(id),
    [completed],
  )

  return { completed, complete, isComplete }
}
