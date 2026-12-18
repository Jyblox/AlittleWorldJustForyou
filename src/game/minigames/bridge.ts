import { clearInput } from '../input'
import type { MiniGameId } from '../types'

export interface MiniGameSession {
  id: number
  game: MiniGameId
  title: string
  /** Objective advanced once when the game is won. */
  quest: string | null
  reward: string
  /** Extra text shown in the win panel. */
  flavor: string
  /** Runs when the player wins; the world scene records progress here. */
  onWin?: () => void
}

let sequence = 0
let active: MiniGameSession | null = null
const listeners = new Set<() => void>()

export function getMiniGame(): MiniGameSession | null {
  return active
}

export function openMiniGame(
  next: Omit<MiniGameSession, 'id'>,
): void {
  sequence += 1
  active = { ...next, id: sequence }
  clearInput()
  listeners.forEach((listener) => listener())
}

export function closeMiniGame(): void {
  active = null
  listeners.forEach((listener) => listener())
}

export function subscribeMiniGame(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
