import { useCallback } from 'react'
import { playChime } from '@/lib/audio'
import { getState, updateState, withId } from '@/lib/storage'
import { useAdventureState } from './useAdventureState'

/** Flower unlocks backed by the shared versioned store. */
export function useFlowerCollection() {
  const unlocked = useAdventureState().progress.flowers

  const unlock = useCallback((id: string) => {
    const alreadyUnlocked = getState().progress.flowers.includes(id)
    if (!alreadyUnlocked) {
      updateState((state) => ({
        ...state,
        progress: {
          ...state.progress,
          flowers: withId(state.progress.flowers, id),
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
