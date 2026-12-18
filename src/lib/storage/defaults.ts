import { initiallyUnlockedIds as defaultFlowers } from '@/data/flowers'
import { letters } from '@/data/letters'
import {
  ANIMATION_PREFERENCES,
  STORAGE_VERSION,
  THEME_IDS,
  WORLD_AREA_IDS,
  type AdventureState,
  type AnimationPreference,
  type ProgressState,
  type SettingsState,
  type ThemeId,
  type WorldState,
} from './types'

export function defaultProgress(): ProgressState {
  return {
    welcomeCompleted: false,
    flowers: [...defaultFlowers],
    letters: letters.filter((letter) => letter.unlocked).map((letter) => letter.id),
    memories: [],
    games: [],
    visited: [],
    surpriseUnlocked: false,
  }
}

export function defaultWorld(): WorldState {
  return {
    area: 'garden',
    position: null,
    // The garden is always reachable; other doors open through play.
    unlockedAreas: ['garden'],
    hearts: [],
    stars: [],
    gifts: [],
    secrets: [],
    quests: {},
    completedQuests: [],
    dialogueSeen: [],
    personalItems: [],
  }
}

export function defaultSettings(): SettingsState {
  return {
    theme: 'blush',
    music: false,
    soundEffects: true,
    animation: 'full',
  }
}

export function defaultState(): AdventureState {
  return {
    version: STORAGE_VERSION,
    progress: defaultProgress(),
    settings: defaultSettings(),
    world: defaultWorld(),
    updatedAt: 0,
  }
}

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.includes(value as ThemeId)
}

export function isWorldAreaId(value: unknown): value is import('./types').WorldAreaId {
  return typeof value === 'string' && WORLD_AREA_IDS.includes(value as import('./types').WorldAreaId)
}

export function isAnimationPreference(
  value: unknown,
): value is AnimationPreference {
  return (
    typeof value === 'string' &&
    ANIMATION_PREFERENCES.includes(value as AnimationPreference)
  )
}
