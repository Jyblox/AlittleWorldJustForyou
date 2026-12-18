import type { DestinationId } from '@/lib/routes'
import {
  isAnimationPreference,
  isThemeId,
  isWorldAreaId,
  defaultProgress,
  defaultSettings,
  defaultWorld,
} from './defaults'
import {
  PERSONAL_ITEM_KINDS,
  STORAGE_VERSION,
  WORLD_AREA_IDS,
  type AdventureState,
  type PersonalItemKind,
  type PersonalWorldItem,
  type ProgressState,
  type SettingsState,
  type WorldAreaId,
  type WorldState,
} from './types'

/** Keys written by phases before the versioned store existed. */
const LEGACY_KEYS = {
  welcome: 'a-little-world:welcome-completed',
  flowers: 'a-little-world:flowers-unlocked',
  letters: 'a-little-world:letters-unlocked',
} as const

function uniqueStrings(value: unknown[]): string[] {
  return Array.from(
    new Set(
      value.filter(
        (item): item is string =>
          typeof item === 'string' && item.trim().length > 0,
      ),
    ),
  )
}

function readLegacy(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function readLegacyList(key: string): string[] {
  const raw = readLegacy(key)
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? uniqueStrings(parsed) : []
  } catch {
    return []
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function normalizeProgress(value: unknown): ProgressState {
  const fallback = defaultProgress()
  const source = asRecord(value)
  if (!source) return fallback

  const savedFlowers = Array.isArray(source.flowers)
    ? uniqueStrings(source.flowers)
    : []
  const savedLetters = Array.isArray(source.letters)
    ? uniqueStrings(source.letters)
    : []

  return {
    welcomeCompleted:
      typeof source.welcomeCompleted === 'boolean'
        ? source.welcomeCompleted
        : fallback.welcomeCompleted,
    // Items that start unlocked are re-applied so updates never close them.
    flowers: uniqueStrings([...fallback.flowers, ...savedFlowers]),
    letters: uniqueStrings([...fallback.letters, ...savedLetters]),
    memories: Array.isArray(source.memories)
      ? uniqueStrings(source.memories)
      : fallback.memories,
    games: Array.isArray(source.games)
      ? uniqueStrings(source.games)
      : fallback.games,
    visited: Array.isArray(source.visited)
      ? (uniqueStrings(source.visited) as DestinationId[])
      : fallback.visited,
    surpriseUnlocked:
      typeof source.surpriseUnlocked === 'boolean'
        ? source.surpriseUnlocked
        : fallback.surpriseUnlocked,
  }
}

function normalizeSettings(value: unknown): SettingsState {
  const fallback = defaultSettings()
  const source = asRecord(value)
  if (!source) return fallback

  return {
    theme: isThemeId(source.theme) ? source.theme : fallback.theme,
    music:
      typeof source.music === 'boolean' ? source.music : fallback.music,
    soundEffects:
      typeof source.soundEffects === 'boolean'
        ? source.soundEffects
        : fallback.soundEffects,
    animation: isAnimationPreference(source.animation)
      ? source.animation
      : fallback.animation,
  }
}

function normalizePersonalItems(value: unknown): PersonalWorldItem[] {
  if (!Array.isArray(value)) return []
  const items: PersonalWorldItem[] = []
  value.forEach((raw) => {
    const rec = asRecord(raw)
    if (!rec) return
    const id = typeof rec.id === 'string' ? rec.id.trim() : ''
    const kind =
      typeof rec.kind === 'string' &&
      PERSONAL_ITEM_KINDS.includes(rec.kind as PersonalItemKind)
        ? (rec.kind as PersonalItemKind)
        : null
    const area = isWorldAreaId(rec.area) ? rec.area : null
    const title = typeof rec.title === 'string' ? rec.title.trim() : ''
    const message = typeof rec.message === 'string' ? rec.message : ''
    if (!id || !kind || !area || !title) return
    items.push({
      id,
      kind,
      area,
      x: finiteNumber(rec.x, 0),
      y: finiteNumber(rec.y, 0),
      title,
      message,
      imageUrl: typeof rec.imageUrl === 'string' ? rec.imageUrl : undefined,
      subtitle: typeof rec.subtitle === 'string' ? rec.subtitle : undefined,
      variant:
        typeof rec.variant === 'number' && Number.isFinite(rec.variant)
          ? rec.variant
          : undefined,
      createdAt: finiteNumber(rec.createdAt, 0),
    })
  })
  return items
}

/** v1 stores had no world field; merging defaults keeps every older save playable. */
export function normalizeWorld(value: unknown): WorldState {
  const fallback = defaultWorld()
  const source = asRecord(value)
  if (!source) return fallback

  const savedAreas = Array.isArray(source.unlockedAreas)
    ? uniqueStrings(source.unlockedAreas).filter(isWorldAreaId)
    : []

  const quests: Record<string, number> = {}
  const savedQuests = asRecord(source.quests)
  if (savedQuests) {
    Object.entries(savedQuests).forEach(([id, amount]) => {
      const count = finiteNumber(amount, 0)
      if (count > 0) quests[id] = count
    })
  }

  const rawPosition = asRecord(source.position)
  const position = rawPosition
    ? {
        x: finiteNumber(rawPosition.x, 0),
        y: finiteNumber(rawPosition.y, 0),
      }
    : null

  return {
    area: isWorldAreaId(source.area) ? source.area : fallback.area,
    position,
    unlockedAreas: Array.from(
      new Set<WorldAreaId>([...fallback.unlockedAreas, ...savedAreas]),
    ).filter((id) => WORLD_AREA_IDS.includes(id)),
    hearts: Array.isArray(source.hearts) ? uniqueStrings(source.hearts) : [],
    stars: Array.isArray(source.stars) ? uniqueStrings(source.stars) : [],
    gifts: Array.isArray(source.gifts) ? uniqueStrings(source.gifts) : [],
    secrets: Array.isArray(source.secrets) ? uniqueStrings(source.secrets) : [],
    quests,
    completedQuests: Array.isArray(source.completedQuests)
      ? uniqueStrings(source.completedQuests)
      : [],
    dialogueSeen: Array.isArray(source.dialogueSeen)
      ? uniqueStrings(source.dialogueSeen)
      : [],
    personalItems: normalizePersonalItems(source.personalItems),
  }
}

/** Parse any stored payload into a safe current state; corrupt fields fall back individually. */
export function normalizeState(value: unknown): AdventureState {
  const source = asRecord(value)
  return {
    version: STORAGE_VERSION,
    progress: normalizeProgress(source?.progress),
    settings: normalizeSettings(source?.settings),
    world: normalizeWorld(source?.world),
    updatedAt: finiteNumber(source?.updatedAt, 0),
  }
}

/** Fold pre-version keys into the current record without dropping newer data. */
export function migrateLegacyState(state: AdventureState): AdventureState {
  const legacyWelcome = readLegacy(LEGACY_KEYS.welcome)
  const legacyFlowers = readLegacyList(LEGACY_KEYS.flowers)
  const legacyLetters = readLegacyList(LEGACY_KEYS.letters)

  if (
    legacyWelcome !== 'true' &&
    legacyFlowers.length === 0 &&
    legacyLetters.length === 0
  ) {
    return state
  }

  return {
    ...state,
    progress: {
      ...state.progress,
      welcomeCompleted: state.progress.welcomeCompleted || legacyWelcome === 'true',
      flowers: uniqueStrings([...state.progress.flowers, ...legacyFlowers]),
      letters: uniqueStrings([...state.progress.letters, ...legacyLetters]),
    },
  }
}
