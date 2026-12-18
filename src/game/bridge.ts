import type { PortraitKind } from './ui-types'

export interface QuestHud {
  id: string
  title: string
  done: number
  target: number
  complete: boolean
}

export interface HudState {
  areaName: string
  areaSubtitle: string
  hearts: number
  heartsTotal: number
  flowers: number
  flowersTotal: number
  stars: number
  quest: QuestHud | null
  prompt: string | null
  paused: boolean
  playerX: number
  playerY: number
  toast: string | null
  reward: { title: string; message: string } | null
}

export interface DialogueState {
  id: number
  speaker: string
  portrait?: PortraitKind
  lines: string[]
  onDone?: () => void
}

export interface PhotoRevealState {
  id: number
  title: string
  caption: string
  imageUrl?: string
  subtitle?: string
  kind: 'photo' | 'memory' | 'letter' | 'note' | 'flower' | 'gift'
}

let hud: HudState = {
  areaName: 'The Enchanted Garden',
  areaSubtitle: 'underneath a lavender sky',
  hearts: 0,
  heartsTotal: 5,
  flowers: 0,
  flowersTotal: 12,
  stars: 0,
  quest: null,
  prompt: null,
  paused: false,
  playerX: 1340,
  playerY: 1030,
  toast: null,
  reward: null,
}

const hudListeners = new Set<() => void>()
const dialogueListeners = new Set<() => void>()
const photoListeners = new Set<() => void>()
const worldSyncListeners = new Set<() => void>()

let dialogue: DialogueState | null = null
let dialogueSequence = 0
let photoReveal: PhotoRevealState | null = null
let photoSequence = 0

export function getHud(): HudState {
  return hud
}

export function setHud(patch: Partial<HudState>): void {
  hud = { ...hud, ...patch }
  hudListeners.forEach((listener) => listener())
}

export function subscribeHud(listener: () => void): () => void {
  hudListeners.add(listener)
  return () => hudListeners.delete(listener)
}

export function getDialogue(): DialogueState | null {
  return dialogue
}

export function showDialogue(next: Omit<DialogueState, 'id'>): void {
  dialogueSequence += 1
  dialogue = { ...next, id: dialogueSequence }
  dialogueListeners.forEach((listener) => listener())
}

export function hideDialogue(): void {
  dialogue = null
  dialogueListeners.forEach((listener) => listener())
}

export function subscribeDialogue(listener: () => void): () => void {
  dialogueListeners.add(listener)
  return () => dialogueListeners.delete(listener)
}

export function getPhotoReveal(): PhotoRevealState | null {
  return photoReveal
}

export function showPhotoReveal(next: Omit<PhotoRevealState, 'id'>): void {
  photoSequence += 1
  photoReveal = { ...next, id: photoSequence }
  photoListeners.forEach((listener) => listener())
}

export function hidePhotoReveal(): void {
  photoReveal = null
  photoListeners.forEach((listener) => listener())
}

export function subscribePhotoReveal(listener: () => void): () => void {
  photoListeners.add(listener)
  return () => photoListeners.delete(listener)
}

/** Notify the active Phaser scene to refresh user-placed personal items. */
export function notifyWorldSync(): void {
  worldSyncListeners.forEach((listener) => listener())
}

export function subscribeWorldSync(listener: () => void): () => void {
  worldSyncListeners.add(listener)
  return () => worldSyncListeners.delete(listener)
}
