export const WITCH_SHEET_KEY = 'player-witch'
export const WITCH_SHEET_URL = '/assets/character/witch-spritesheet.png'
export const WITCH_FRAME_WIDTH = 64
export const WITCH_FRAME_HEIGHT = 80
export const WITCH_ANCHOR = { x: 0.5, y: 0.88 } as const

export const CHARACTER_DIRECTIONS = ['down', 'left', 'right', 'up'] as const
export type CharacterDirection = (typeof CHARACTER_DIRECTIONS)[number]

export const CHARACTER_ACTIONS = ['idle', 'walk', 'run', 'interact'] as const
export type CharacterAction = (typeof CHARACTER_ACTIONS)[number]

export const WITCH_COLS_PER_ROW = 12

export function animKey(
  action: CharacterAction,
  direction: CharacterDirection,
): string {
  return `witch-${action}-${direction}`
}
