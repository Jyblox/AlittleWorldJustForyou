import { flowerIds, initiallyUnlockedIds } from '../data/flowers.ts'

const FLOWER_STORAGE_KEY = 'a-little-world:flowers-unlocked'

export function unlockFlower(unlocked: string[], id: string): string[] {
  return unlocked.includes(id) ? unlocked : [...unlocked, id]
}

/** Read saved unlocks, always preserving the flowers that start open. */
export function loadUnlockedFlowers(): string[] {
  if (typeof window === 'undefined') return [...initiallyUnlockedIds]

  try {
    const raw = window.localStorage.getItem(FLOWER_STORAGE_KEY)
    if (!raw) return [...initiallyUnlockedIds]

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return [...initiallyUnlockedIds]

    const saved = parsed.filter(
      (id): id is string => typeof id === 'string' && flowerIds.includes(id),
    )
    return Array.from(new Set([...initiallyUnlockedIds, ...saved]))
  } catch {
    return [...initiallyUnlockedIds]
  }
}

/** Persist unlocks without throwing in private browsing modes. */
export function saveUnlockedFlowers(unlocked: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(FLOWER_STORAGE_KEY, JSON.stringify(unlocked))
  } catch {
    // The session still works in memory if storage is unavailable.
  }
}
