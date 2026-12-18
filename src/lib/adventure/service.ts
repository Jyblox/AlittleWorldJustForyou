import { codePrefix, formatCode, generateInviteCode, hashInviteCode, normalizeCode } from './code'
import { cloneAdventure, createDefaultAdventure } from './defaults'
import {
  getActiveAdventure,
  getCreatorDraft,
  getRecipientSession,
  listPublishedRecords,
  resetCreatorDraft,
  saveCreatorDraft,
  savePublishedRecords,
  setActiveAdventure,
  setAdventureMode,
  setRecipientSession,
} from './storage'
import type { AdventureContent, PublishedAdventureRecord, RecipientSession } from './types'

export interface PublishResult {
  code: string
  record: PublishedAdventureRecord
  adventure: AdventureContent
}

export interface RedeemResult {
  ok: true
  session: RecipientSession
  adventure: AdventureContent
}

export interface RedeemError {
  ok: false
  reason: 'invalid' | 'expired' | 'revoked' | 'rate-limited'
  message: string
}

const REDEEM_ATTEMPTS_KEY = 'a-little-world:redeem-attempts'
const MAX_ATTEMPTS = 8
const WINDOW_MS = 10 * 60 * 1000

function readAttempts(): number[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(REDEEM_ATTEMPTS_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : []
  } catch {
    return []
  }
}

function writeAttempts(attempts: number[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(REDEEM_ATTEMPTS_KEY, JSON.stringify(attempts))
}

function checkRateLimit(): boolean {
  const now = Date.now()
  const recent = readAttempts().filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  writeAttempts(recent)
  return recent.length <= MAX_ATTEMPTS
}

export function getDraft() {
  return getCreatorDraft()
}

export function saveDraft(content: AdventureContent) {
  return saveCreatorDraft(content)
}

export function resetDraft() {
  return resetCreatorDraft()
}

export async function publishAdventure(content: AdventureContent): Promise<PublishResult> {
  const code = generateInviteCode()
  const hash = await hashInviteCode(code)
  const now = Date.now()
  const adventure: AdventureContent = {
    ...cloneAdventure(content),
    meta: {
      ...content.meta,
      status: 'published',
      updatedAt: now,
      publishedAt: now,
      id: content.meta.id === 'default-adventure' ? `adv-${now}` : content.meta.id,
    },
  }

  const record: PublishedAdventureRecord = {
    adventureId: adventure.meta.id,
    codeHash: hash,
    codePrefix: codePrefix(code),
    codeHint: formatCode(code).slice(-4),
    createdAt: now,
    // default: no expiration; creator can set later in real backend
    snapshot: adventure,
  }

  const records = listPublishedRecords().filter((r) => r.adventureId !== adventure.meta.id)
  records.unshift(record)
  savePublishedRecords(records)
  saveCreatorDraft(adventure)
  return { code: formatCode(code), record, adventure }
}

export async function redeemInviteCode(input: string): Promise<RedeemResult | RedeemError> {
  if (typeof window !== 'undefined' && !checkRateLimit()) {
    return {
      ok: false,
      reason: 'rate-limited',
      message: 'Too many attempts. Please wait a little while and try again.',
    }
  }

  const normalized = normalizeCode(input)
  if (normalized.length < 8) {
    return { ok: false, reason: 'invalid', message: 'That code doesn\'t look complete yet.' }
  }

  const hash = await hashInviteCode(normalized)
  const record = listPublishedRecords().find((r) => r.codeHash === hash)
  if (!record) {
    return { ok: false, reason: 'invalid', message: 'We couldn\'t find an adventure for that code.' }
  }
  if (record.revokedAt) {
    return { ok: false, reason: 'revoked', message: 'This invitation code was revoked by its creator.' }
  }
  if (record.expiresAt && record.expiresAt < Date.now()) {
    return { ok: false, reason: 'expired', message: 'This invitation code has expired.' }
  }

  const session: RecipientSession = {
    adventureId: record.adventureId,
    codePrefix: record.codePrefix,
    recipientName: record.snapshot.people.recipientName,
    creatorName: record.snapshot.people.creatorName,
    title: record.snapshot.meta.title,
    redeemedAt: Date.now(),
  }

  setRecipientSession(session)
  setActiveAdventure(record.snapshot)
  setAdventureMode('recipient')
  return { ok: true, session, adventure: record.snapshot }
}

export function startDefaultAdventure() {
  const adventure = createDefaultAdventure()
  setRecipientSession(null)
  setActiveAdventure(adventure)
  setAdventureMode('default')
  return adventure
}

export function startCreatorMode() {
  setAdventureMode('creator')
  return getCreatorDraft()
}

export function getActiveOrDefault() {
  return getActiveAdventure() ?? createDefaultAdventure()
}

export function revokePublishedAdventure(adventureId: string) {
  const records = listPublishedRecords().map((r) =>
    r.adventureId === adventureId ? { ...r, revokedAt: Date.now() } : r,
  )
  savePublishedRecords(records)
  const session = getRecipientSession()
  if (session?.adventureId === adventureId) setRecipientSession(null)
}

export function regenerateCodeForAdventure(adventure: AdventureContent) {
  // local demo: publish again creates a new code and replaces record
  return publishAdventure(adventure)
}

export function getLatestPublishedForDraft(draft: AdventureContent) {
  return listPublishedRecords().find((r) => r.adventureId === draft.meta.id) ?? null
}

export function formatPublishedStatus(record: PublishedAdventureRecord | null) {
  if (!record) return 'Not published yet'
  if (record.revokedAt) return `Revoked · ${record.codePrefix}`
  if (record.expiresAt && record.expiresAt < Date.now()) return `Expired · ${record.codePrefix}`
  return `Published · ${record.codePrefix}`
}

export function leaveRecipientSession() {
  setRecipientSession(null)
  setAdventureMode('default')
  setActiveAdventure(createDefaultAdventure())
}
