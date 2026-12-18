import type Phaser from 'phaser'
import { makePixelTexture, px, pxEllipse } from '../pixelArt'

interface PixelPersonColors {
  coat: string
  coatShadow: string
  trim: string
  hair: string
  hairHi: string
  skin: string
  skinShadow: string
  hat?: string
  hatBand?: string
  isWitch?: boolean
}

function drawPixelPerson(
  ctx: CanvasRenderingContext2D,
  dir: 'down' | 'up' | 'left' | 'right',
  frame: number,
  c: PixelPersonColors,
): void {
  // Grid is 24x32 at PX=2 => 48x64 canvas
  const bob = frame === 1 ? -1 : 0
  const legL = frame === 1 ? -1 : frame === 2 ? 1 : 0
  const legR = -legL

  // Shadow
  pxEllipse(ctx, 12, 29, 6, 2, 'rgba(18, 16, 44, 0.42)')

  // Boots / Legs
  if (dir === 'left' || dir === 'right') {
    px(ctx, 10 + legL, 25 + bob, 3, 4, '#2b2442')
    px(ctx, 12 + legR, 25 + bob, 3, 4, '#3d335c')
  } else {
    px(ctx, 8, 25 + bob + (frame === 1 ? -1 : 0), 3, 4, '#2b2442')
    px(ctx, 13, 25 + bob + (frame === 2 ? -1 : 0), 3, 4, '#2b2442')
  }

  // Coat / Dress
  px(ctx, 7, 17 + bob, 10, 9, c.coat)
  px(ctx, 7, 23 + bob, 10, 3, c.coatShadow)
  // Collar / trim
  px(ctx, 9, 17 + bob, 6, 2, c.trim)
  if (dir !== 'up') {
    px(ctx, 11, 19 + bob, 2, 5, c.trim)
  }

  // Arms
  const armSwing = frame === 1 ? 1 : frame === 2 ? -1 : 0
  if (dir === 'left') {
    px(ctx, 10 + armSwing, 18 + bob, 3, 5, c.coatShadow)
    px(ctx, 10 + armSwing, 23 + bob, 2, 2, c.skin)
  } else if (dir === 'right') {
    px(ctx, 11 - armSwing, 18 + bob, 3, 5, c.coatShadow)
    px(ctx, 12 - armSwing, 23 + bob, 2, 2, c.skin)
  } else {
    px(ctx, 5, 18 + bob + armSwing, 2, 5, c.coat)
    px(ctx, 5, 23 + bob + armSwing, 2, 2, c.skin)
    px(ctx, 17, 18 + bob - armSwing, 2, 5, c.coat)
    px(ctx, 17, 23 + bob - armSwing, 2, 2, c.skin)
  }

  // Head
  px(ctx, 7, 7 + bob, 10, 10, c.skin)
  px(ctx, 7, 15 + bob, 10, 2, c.skinShadow)

  // Hair base
  if (dir === 'up') {
    px(ctx, 6, 6 + bob, 12, 11, c.hair)
    px(ctx, 8, 7 + bob, 8, 3, c.hairHi)
    px(ctx, 7, 16 + bob, 10, 2, c.hair)
  } else if (dir === 'left') {
    px(ctx, 7, 5 + bob, 10, 4, c.hair)
    px(ctx, 11, 7 + bob, 7, 9, c.hair)
    px(ctx, 9, 6 + bob, 5, 2, c.hairHi)
  } else if (dir === 'right') {
    px(ctx, 7, 5 + bob, 10, 4, c.hair)
    px(ctx, 6, 7 + bob, 7, 9, c.hair)
    px(ctx, 10, 6 + bob, 5, 2, c.hairHi)
  } else {
    // Front bangs & side tufts (matching red-haired cozy protagonist!)
    px(ctx, 6, 6 + bob, 12, 4, c.hair)
    px(ctx, 6, 8 + bob, 2, 7, c.hair)
    px(ctx, 16, 8 + bob, 2, 7, c.hair)
    px(ctx, 8, 6 + bob, 8, 2, c.hairHi)
    // Cute top bow / hair puff
    px(ctx, 9, 4 + bob, 6, 2, c.hair)
    px(ctx, 10, 5 + bob, 4, 1, c.hairHi)
  }

  // Eyes & rosy cheeks
  if (dir === 'down') {
    px(ctx, 9, 12 + bob, 2, 2, '#241a38')
    px(ctx, 13, 12 + bob, 2, 2, '#241a38')
    px(ctx, 8, 14 + bob, 2, 1, '#f49cb8')
    px(ctx, 14, 14 + bob, 2, 1, '#f49cb8')
  } else if (dir === 'left') {
    px(ctx, 8, 12 + bob, 2, 2, '#241a38')
    px(ctx, 8, 14 + bob, 2, 1, '#f49cb8')
  } else if (dir === 'right') {
    px(ctx, 14, 12 + bob, 2, 2, '#241a38')
    px(ctx, 14, 14 + bob, 2, 1, '#f49cb8')
  }

  // Optional pointed witch hat
  if (c.isWitch && c.hat) {
    px(ctx, 4, 7 + bob, 16, 2, c.hat)
    px(ctx, 6, 5 + bob, 12, 2, c.hatBand ?? '#a78bfa')
    px(ctx, 8, 3 + bob, 8, 2, c.hat)
    px(ctx, 10, 1 + bob, 5, 2, c.hat)
    px(ctx, 12, 0 + bob, 3, 1, c.hat)
  } else if (c.hat) {
    px(ctx, 5, 6 + bob, 14, 2, c.hat)
    px(ctx, 7, 4 + bob, 10, 2, c.hatBand ?? c.trim)
  }
}

export function ensureCharacterTextures(scene: Phaser.Scene): void {
  // Stargazer Witch NPC (matching reference image: white robe, pointed purple hat!)
  for (let frame = 0; frame < 2; frame += 1) {
    makePixelTexture(scene, `npc:witch-${frame}`, 48, 64, (ctx) => {
      drawPixelPerson(ctx, 'down', frame === 1 ? 1 : 0, {
        coat: '#f1eaf8',
        coatShadow: '#cfc4e6',
        trim: '#c084fc',
        hair: '#3b254a',
        hairHi: '#5b3973',
        skin: '#c9886b',
        skinShadow: '#a6684f',
        hat: '#2e2759',
        hatBand: '#e879f9',
        isWitch: true,
      })
    })
  }
  makePixelTexture(scene, 'npc:witch', 48, 64, (ctx) => {
    drawPixelPerson(ctx, 'down', 0, {
      coat: '#f1eaf8',
      coatShadow: '#cfc4e6',
      trim: '#c084fc',
      hair: '#3b254a',
      hairHi: '#5b3973',
      skin: '#c9886b',
      skinShadow: '#a6684f',
      hat: '#2e2759',
      hatBand: '#e879f9',
      isWitch: true,
    })
  })

  makePixelTexture(scene, 'npc:gardener', 48, 64, (ctx) => {
    drawPixelPerson(ctx, 'down', 0, {
      coat: '#4b6e82',
      coatShadow: '#344f61',
      trim: '#f9a8d4',
      hair: '#e2d5ec',
      hairHi: '#ffffff',
      skin: '#f7d5c2',
      skinShadow: '#dcb29d',
      hat: '#8e6c88',
      hatBand: '#f9a8d4',
    })
  })

  makePixelTexture(scene, 'npc:child', 48, 64, (ctx) => {
    drawPixelPerson(ctx, 'down', 0, {
      coat: '#9b7fd1',
      coatShadow: '#7358ad',
      trim: '#fef3c7',
      hair: '#69496e',
      hairHi: '#8c6591',
      skin: '#fde0ce',
      skinShadow: '#e6b8a2',
    })
  })

  makePixelTexture(scene, 'npc:friend', 48, 64, (ctx) => {
    drawPixelPerson(ctx, 'down', 0, {
      coat: '#5579b8',
      coatShadow: '#3b588f',
      trim: '#f9a8d4',
      hair: '#362647',
      hairHi: '#553f6e',
      skin: '#f2cbb6',
      skinShadow: '#d4a68e',
    })
  })

  makePixelTexture(scene, 'npc:self', 48, 64, (ctx) => {
    drawPixelPerson(ctx, 'down', 0, {
      coat: '#d97ca4',
      coatShadow: '#a65479',
      trim: '#fff5e6',
      hair: '#5e3c68',
      hairHi: '#845991',
      skin: '#fde0ce',
      skinShadow: '#e6b8a2',
    })
  })

  // Moonlight Cat NPC
  makePixelTexture(scene, 'npc:cat', 44, 44, (ctx) => {
    pxEllipse(ctx, 11, 19, 6, 2, 'rgba(18, 16, 44, 0.35)')
    px(ctx, 7, 12, 8, 7, '#e2d7f5')
    px(ctx, 7, 17, 8, 2, '#bfb0de')
    px(ctx, 7, 6, 8, 7, '#efe8fc')
    // Ears
    px(ctx, 7, 3, 2, 3, '#d2c2ed')
    px(ctx, 13, 3, 2, 3, '#d2c2ed')
    px(ctx, 8, 4, 1, 2, '#f49cb8')
    px(ctx, 13, 4, 1, 2, '#f49cb8')
    // Eyes & nose
    px(ctx, 9, 9, 1, 2, '#fde047')
    px(ctx, 12, 9, 1, 2, '#fde047')
    px(ctx, 10, 11, 2, 1, '#f472b6')
    // Curled tail
    px(ctx, 15, 14, 3, 2, '#d2c2ed')
    px(ctx, 17, 12, 2, 3, '#efe8fc')
  })
}
