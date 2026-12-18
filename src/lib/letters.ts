import { letters, type Letter } from '@/data/letters'

const LETTER_STORAGE_KEY = 'a-little-world:letters-unlocked'

function initiallyUnlockedIds(): string[] {
  return letters.filter((letter) => letter.unlocked).map((letter) => letter.id)
}

/** Read saved unlocks, always preserving letters that begin unlocked. */
export function loadUnlockedLetters(): string[] {
  const defaults = initiallyUnlockedIds()
  if (typeof window === 'undefined') return defaults

  try {
    const raw = window.localStorage.getItem(LETTER_STORAGE_KEY)
    if (!raw) return defaults

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return defaults

    const ids = new Set(letters.map((letter) => letter.id))
    const saved = parsed.filter(
      (id): id is string => typeof id === 'string' && ids.has(id),
    )
    return Array.from(new Set([...defaults, ...saved]))
  } catch {
    return defaults
  }
}

export function saveUnlockedLetters(unlocked: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LETTER_STORAGE_KEY, JSON.stringify(unlocked))
  } catch {
    // Letters remain available in memory when storage is unavailable.
  }
}

export function unlockLetter(unlocked: string[], id: string): string[] {
  if (!letters.some((letter) => letter.id === id) || unlocked.includes(id)) {
    return unlocked
  }
  return [...unlocked, id]
}

export function getAdjacentLetter(
  items: Letter[],
  currentId: string,
  direction: 1 | -1,
): Letter | null {
  if (items.length === 0) return null
  const index = items.findIndex((letter) => letter.id === currentId)
  if (index === -1) return items[0]
  return items[(index + direction + items.length) % items.length]
}

export const allLetters = letters
