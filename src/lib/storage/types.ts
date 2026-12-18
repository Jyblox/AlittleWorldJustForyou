import type { DestinationId } from '@/lib/routes'

/**
 * One versioned record holds everything that must survive a refresh.
 * Keeping it in a single document makes a future cloud sync a single upload.
 */
export const STORAGE_KEY = 'a-little-world:state'
export const STORAGE_VERSION = 2

export const THEME_IDS = ['blush', 'midnight', 'lavender', 'vintage'] as const
export type ThemeId = (typeof THEME_IDS)[number]

export const ANIMATION_PREFERENCES = ['full', 'gentle', 'off'] as const
export type AnimationPreference = (typeof ANIMATION_PREFERENCES)[number]

/** The five physically explorable game areas. */
export const WORLD_AREA_IDS = [
  'garden',
  'forest',
  'town',
  'lake',
  'secret',
] as const
export type WorldAreaId = (typeof WORLD_AREA_IDS)[number]

export const PERSONAL_ITEM_KINDS = [
  'photo',
  'letter',
  'note',
  'memory',
  'flower',
  'gift',
] as const
export type PersonalItemKind = (typeof PERSONAL_ITEM_KINDS)[number]

export interface PersonalWorldItem {
  id: string
  kind: PersonalItemKind
  area: WorldAreaId
  x: number
  y: number
  title: string
  message: string
  imageUrl?: string
  subtitle?: string
  variant?: number
  createdAt: number
}

export interface WorldState {
  area: WorldAreaId
  /** Last player position in the current area, restored on reopen. */
  position: { x: number; y: number } | null
  unlockedAreas: WorldAreaId[]
  hearts: string[]
  stars: string[]
  gifts: string[]
  secrets: string[]
  /** Objective id -> number of items found so far. */
  quests: Record<string, number>
  completedQuests: string[]
  dialogueSeen: string[]
  /** User-placed photographs, letters, hidden messages, memories, flowers & gifts. */
  personalItems: PersonalWorldItem[]
}

export interface ProgressState {
  welcomeCompleted: boolean
  flowers: string[]
  letters: string[]
  memories: string[]
  games: string[]
  visited: DestinationId[]
  surpriseUnlocked: boolean
}

export interface SettingsState {
  theme: ThemeId
  music: boolean
  soundEffects: boolean
  animation: AnimationPreference
}

export interface AdventureState {
  version: typeof STORAGE_VERSION
  progress: ProgressState
  settings: SettingsState
  world: WorldState
  updatedAt: number
}
