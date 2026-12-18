import type { DestinationId } from '@/lib/routes'
import type { WorldAreaId } from '@/lib/storage/types'

/**
 * Every condition for the Final Surprise lives here. Change these values (or
 * add another requirement below) without touching the page or storage code.
 */
export interface SurpriseUnlockConfig {
  /** Overall adventure percentage required, including this final door. */
  minPercent: number
  /** Website destinations that must have been visited. */
  requiredDestinations: DestinationId[]
  /** Physical game areas that must be unlocked. */
  requiredWorldAreas: WorldAreaId[]
  /** World quests that must be complete. */
  requiredQuests: string[]
  /** Minimum collectible counts. */
  minimums: {
    flowers: number
    letters: number
    memories: number
    games: number
  }
}

export const SURPRISE_UNLOCK: SurpriseUnlockConfig = {
  minPercent: 55,
  requiredDestinations: ['garden', 'memories', 'games', 'letters', 'promise'],
  requiredWorldAreas: ['garden', 'forest', 'town', 'lake', 'secret'],
  requiredQuests: [
    'garden-hearts',
    'forest-memories',
    'town-trivia',
    'lake-hearts',
    'secret-finale',
  ],
  minimums: {
    flowers: 8,
    letters: 3,
    memories: 4,
    games: 3,
  },
}
