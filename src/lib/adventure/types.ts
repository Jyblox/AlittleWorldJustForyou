import type { WorldAreaId } from '@/lib/storage/types'

export type AdventureMode = 'default' | 'creator' | 'recipient'

export interface AdventurePerson {
  creatorName: string
  recipientName: string
}

export interface AdventureMeta {
  id: string
  title: string
  welcomeMessage: string
  specialDate?: string
  createdAt: number
  updatedAt: number
  publishedAt?: number
  status: 'draft' | 'published'
}

export interface AdventurePhoto {
  id: string
  title: string
  caption: string
  /** data URL, local path, or remote URL */
  src: string
  area?: WorldAreaId
  placement?: { x: number; y: number }
  isDefault?: boolean
  storagePath?: string
}

export interface AdventureLetter {
  id: string
  title: string
  shortTitle: string
  preview: string
  body: string[]
  closing: string
  signature: string
  isDefault?: boolean
}

export interface AdventureMemory {
  id: string
  title: string
  date: string
  caption: string
  story: string
  image?: string
  storagePath?: string
  imageAlt: string
  area?: WorldAreaId
  isDefault?: boolean
}

export interface AdventureQuest {
  id: string
  title: string
  description: string
  reward: string
  /** existing world quest id this customizes, or a custom objective marker */
  bindsTo?: string
  isDefault?: boolean
}

export interface AdventureFinalSurprise {
  eyebrow: string
  title: string
  message: string
  dedicationLines: string[]
  signature: string
  photoSrc?: string
  photoStoragePath?: string
  photoCaption: string
  letterTitle: string
  letterParagraphs: string[]
  letterSignature: string
  endingTitle: string
  endingLines: string[]
  keepsake: string
}

export interface AdventureContent {
  meta: AdventureMeta
  people: AdventurePerson
  photos: AdventurePhoto[]
  letters: AdventureLetter[]
  memories: AdventureMemory[]
  quests: AdventureQuest[]
  finalSurprise: AdventureFinalSurprise
  gardenMessages: { flowerId: string; message: string }[]
}

export interface PublishedAdventureRecord {
  adventureId: string
  codeHash: string
  codePrefix: string
  codeHint: string
  createdAt: number
  expiresAt?: number
  revokedAt?: number
  /** The published snapshot; local demo stores it. Real deployment stores in Supabase. */
  snapshot: AdventureContent
}

export interface RecipientSession {
  adventureId: string
  codePrefix: string
  recipientName: string
  creatorName: string
  title: string
  redeemedAt: number
}
