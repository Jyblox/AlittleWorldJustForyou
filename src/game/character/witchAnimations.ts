import Phaser from 'phaser'
import {
  CHARACTER_DIRECTIONS,
  WITCH_ANCHOR,
  WITCH_COLS_PER_ROW,
  WITCH_FRAME_HEIGHT,
  WITCH_FRAME_WIDTH,
  WITCH_SHEET_KEY,
  WITCH_SHEET_URL,
  animKey,
  type CharacterAction,
  type CharacterDirection,
} from './witchConfig'

export {
  CHARACTER_DIRECTIONS,
  WITCH_ANCHOR,
  WITCH_FRAME_HEIGHT,
  WITCH_FRAME_WIDTH,
  WITCH_SHEET_KEY,
  WITCH_SHEET_URL,
  animKey,
}
export type { CharacterAction, CharacterDirection }

export function preloadWitchSprite(scene: Phaser.Scene): void {
  if (!scene.textures.exists(WITCH_SHEET_KEY)) {
    scene.load.spritesheet(WITCH_SHEET_KEY, WITCH_SHEET_URL, {
      frameWidth: WITCH_FRAME_WIDTH,
      frameHeight: WITCH_FRAME_HEIGHT,
    })
  }
}

export function registerWitchAnimations(scene: Phaser.Scene): void {
  if (!scene.textures.exists(WITCH_SHEET_KEY)) return

  scene.textures.get(WITCH_SHEET_KEY).setFilter(Phaser.Textures.FilterMode.NEAREST)

  CHARACTER_DIRECTIONS.forEach((direction, rowIndex) => {
    const base = rowIndex * WITCH_COLS_PER_ROW

    const defs: Array<{
      action: CharacterAction
      frames: number[]
      frameRate: number
      repeat: number
    }> = [
      { action: 'idle', frames: [base + 0, base + 1], frameRate: 3, repeat: -1 },
      {
        action: 'walk',
        frames: [base + 2, base + 3, base + 4, base + 5],
        frameRate: 9,
        repeat: -1,
      },
      {
        action: 'run',
        frames: [base + 6, base + 7, base + 8, base + 9],
        frameRate: 14,
        repeat: -1,
      },
      {
        action: 'interact',
        frames: [base + 10, base + 11, base + 10],
        frameRate: 8,
        repeat: 0,
      },
    ]

    defs.forEach(({ action, frames, frameRate, repeat }) => {
      const key = animKey(action, direction)
      if (scene.anims.exists(key)) return
      scene.anims.create({
        key,
        frames: frames.map((frame) => ({ key: WITCH_SHEET_KEY, frame })),
        frameRate,
        repeat,
      })
    })
  })
}
