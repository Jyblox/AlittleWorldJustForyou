import { useCallback } from 'react'
import { playChime } from '@/lib/audio'
import { getState, updateState, withId } from '@/lib/storage'
import { useAdventureState } from './useAdventureState'

/** Letter unlocks backed by the shared versioned store. */
export function useLetterCollection() {
  const unlocked = useAdventureState().progress.letters

  const unlock = useCallback((id: string) => {
    const alreadyUnlocked = getState().progress.letters.includes(id)
    if (!alreadyUnlocked) {
      updateState((state) => ({
        ...state,
        progress: {
          ...state.progress,
          letters: withId(state.progress.letters, id),
        },
      }))
      playChime('unlock')
    }
    return !alreadyUnlocked
  }, [])

  const isUnlocked = useCallback(
    (id: string) => unlocked.includes(id),
    [unlocked],
  )

  return { unlocked, unlock, isUnlocked }
}
