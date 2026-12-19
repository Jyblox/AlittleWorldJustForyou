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
import { getAccessToken, getSupabaseConfig, isSupabaseConfigured } from '@/lib/supabase'

async function callCloudFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const token = await getAccessToken()
  if (!token) throw new Error('Sign in with your email before using cloud invitations.')
  const { url, publicKey } = getSupabaseConfig()
  const response = await fetch(`${url}/functions/v1/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: publicKey, Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => ({})) as Record<string, unknown>
  if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'The cloud invitation service could not complete the request.')
  return result as T
}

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

async function prepareAdventureAssets(content: AdventureContent): Promise<AdventureContent> {
  const prepared = JSON.parse(JSON.stringify(content)) as AdventureContent
  const upload = async (dataUrl: string) => uploadAdventureImage(dataUrl)
  for (const photo of prepared.photos) {
    if (photo.src.startsWith('data:image/')) {
      const saved = await upload(photo.src)
      photo.src = saved.signedUrl
      photo.storagePath = saved.storagePath
    }
  }
  for (const memory of prepared.memories) {
    if (memory.image?.startsWith('data:image/')) {
      const saved = await upload(memory.image)
      memory.image = saved.signedUrl
      memory.storagePath = saved.storagePath
    }
  }
  if (prepared.finalSurprise.photoSrc?.startsWith('data:image/')) {
    const saved = await upload(prepared.finalSurprise.photoSrc)
    prepared.finalSurprise.photoSrc = saved.signedUrl
    prepared.finalSurprise.photoStoragePath = saved.storagePath
  }
  return prepared
}

export async function publishAdventure(content: AdventureContent): Promise<PublishResult> {
  if (isSupabaseConfigured()) {
    const readyContent = await prepareAdventureAssets(content)
    const result = await callCloudFunction<{
      ok: boolean
      adventureId: string
      publishedAt: number | string
      invitationCode: string
      assets?: Array<{ from: string; storagePath: string; signedUrl: string | null }>
    }>('publish-adventure', { adventure: readyContent })
    const code = formatCode(result.invitationCode)
    const now = typeof result.publishedAt === 'number' ? result.publishedAt : (Date.parse(result.publishedAt) || Date.now())
    const adventure = cloneAdventure(readyContent)
    const uploadedAssets = new Map((result.assets ?? []).map((asset) => [asset.from, asset]))
    for (const photo of adventure.photos) {
      const asset = photo.storagePath ? uploadedAssets.get(photo.storagePath) : undefined
      if (asset) { photo.storagePath = asset.storagePath; if (asset.signedUrl) photo.src = asset.signedUrl }
    }
    for (const memory of adventure.memories) {
      const asset = memory.storagePath ? uploadedAssets.get(memory.storagePath) : undefined
      if (asset) { memory.storagePath = asset.storagePath; if (asset.signedUrl) memory.image = asset.signedUrl }
    }
    const finalPhoto = adventure.finalSurprise.photoStoragePath
      ? uploadedAssets.get(adventure.finalSurprise.photoStoragePath) : undefined
    if (finalPhoto) {
      adventure.finalSurprise.photoStoragePath = finalPhoto.storagePath
      if (finalPhoto.signedUrl) adventure.finalSurprise.photoSrc = finalPhoto.signedUrl
    }
    adventure.meta = { ...adventure.meta, id: result.adventureId, status: 'published', updatedAt: now, publishedAt: now }
    const hash = await hashInviteCode(code)
    const record: PublishedAdventureRecord = {
      adventureId: result.adventureId,
      codeHash: hash,
      codePrefix: codePrefix(code),
      codeHint: code.slice(-4),
      createdAt: now,
      snapshot: adventure,
    }
    saveCreatorDraft(adventure)
    return { code, record, adventure }
  }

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
  if (isSupabaseConfigured()) {
    try {
      const response = await callCloudFunction<{
        ok: boolean
        adventure: { id: string; title: string; content: AdventureContent }
      }>('redeem-invite', { code: input })
      const adventure: AdventureContent = {
        ...response.adventure.content,
        finalSurprise: createDefaultAdventure().finalSurprise,
        meta: { ...response.adventure.content.meta, id: response.adventure.id, status: 'published' },
      }
      const session: RecipientSession = {
        adventureId: response.adventure.id,
        codePrefix: codePrefix(input),
        recipientName: adventure.people.recipientName,
        creatorName: adventure.people.creatorName,
        title: response.adventure.title,
        redeemedAt: Date.now(),
      }
      setRecipientSession(session)
      setActiveAdventure(adventure)
      setAdventureMode('recipient')
      return { ok: true, session, adventure }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The invitation could not be checked.'
      return { ok: false, reason: 'invalid', message }
    }
  }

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


export async function uploadAdventureImage(dataUrl: string): Promise<{ storagePath: string; signedUrl: string }> {
  return callCloudFunction<{ ok: boolean; storagePath: string; signedUrl: string }>(
    "upload-adventure-asset",
    { dataUrl },
  );
}
