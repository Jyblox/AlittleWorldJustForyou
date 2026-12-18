import { cloneAdventure, createDefaultAdventure } from './defaults'
import type {
  AdventureContent,
  AdventureMode,
  PublishedAdventureRecord,
  RecipientSession,
} from './types'

const DRAFT_KEY = 'a-little-world:creator-draft'
const PUBLISHED_KEY = 'a-little-world:published-adventures'
const SESSION_KEY = 'a-little-world:recipient-session'
const MODE_KEY = 'a-little-world:adventure-mode'
const ACTIVE_ADVENTURE_KEY = 'a-little-world:active-adventure'

function canUseStorage() {
  return typeof window !== 'undefined'
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  if (!canUseStorage()) return
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function getAdventureMode(): AdventureMode {
  return readJson<AdventureMode>(MODE_KEY, 'default')
}

export function setAdventureMode(mode: AdventureMode) {
  writeJson(MODE_KEY, mode)
}

export function getCreatorDraft(): AdventureContent {
  const draft = readJson<AdventureContent | null>(DRAFT_KEY, null)
  if (!draft || !draft.meta?.id) return createDefaultAdventure()
  // ensure defaults remain complete if fields missing
  const fallback = createDefaultAdventure()
  return {
    ...fallback,
    ...draft,
    meta: { ...fallback.meta, ...draft.meta, status: 'draft' },
    people: { ...fallback.people, ...draft.people },
    finalSurprise: { ...fallback.finalSurprise, ...draft.finalSurprise },
    photos: Array.isArray(draft.photos) ? draft.photos : fallback.photos,
    letters: Array.isArray(draft.letters) ? draft.letters : fallback.letters,
    memories: Array.isArray(draft.memories) ? draft.memories : fallback.memories,
    quests: Array.isArray(draft.quests) ? draft.quests : fallback.quests,
    gardenMessages:
      Array.isArray(draft.gardenMessages) && draft.gardenMessages.length > 0
        ? draft.gardenMessages
        : fallback.gardenMessages,
  }
}

export function saveCreatorDraft(content: AdventureContent): AdventureContent {
  const next: AdventureContent = {
    ...cloneAdventure(content),
    meta: { ...content.meta, status: 'draft', updatedAt: Date.now() },
  }
  writeJson(DRAFT_KEY, next)
  return next
}

export function resetCreatorDraft(): AdventureContent {
  const fresh = createDefaultAdventure()
  writeJson(DRAFT_KEY, fresh)
  return fresh
}

export function listPublishedRecords(): PublishedAdventureRecord[] {
  return readJson<PublishedAdventureRecord[]>(PUBLISHED_KEY, [])
}

export function savePublishedRecords(records: PublishedAdventureRecord[]) {
  writeJson(PUBLISHED_KEY, records)
}

export function getActiveAdventure(): AdventureContent {
  const stored = readJson<AdventureContent | null>(ACTIVE_ADVENTURE_KEY, null)
  return stored && stored.meta?.id ? stored : createDefaultAdventure()
}

export function setActiveAdventure(content: AdventureContent) {
  writeJson(ACTIVE_ADVENTURE_KEY, cloneAdventure(content))
}

export function clearActiveAdventure() {
  if (!canUseStorage()) return
  window.localStorage.removeItem(ACTIVE_ADVENTURE_KEY)
}

export function getRecipientSession(): RecipientSession | null {
  return readJson<RecipientSession | null>(SESSION_KEY, null)
}

export function setRecipientSession(session: RecipientSession | null) {
  if (!session) {
    if (canUseStorage()) window.localStorage.removeItem(SESSION_KEY)
    return
  }
  writeJson(SESSION_KEY, session)
}
