import type Phaser from 'phaser'
import { hex, makePixelTexture, px, pxCircle, pxEllipse, rng } from '../pixelArt'
import type { AreaPalette } from '../types'

function drawPixelHeart(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  fill: string,
  hi: string,
  outline?: string,
): void {
  const rows = [
    '..oo..oo..',
    '.oFFooFFo.',
    'oFHHFFHHFo',
    'oFHFFFFFFo',
    'oFFFFFFFFo',
    '.oFFFFFFo.',
    '..oFFFFo..',
    '...oFFo...',
    '....oo....',
  ]
  for (let y = 0; y < rows.length; y += 1) {
    for (let x = 0; x < rows[y].length; x += 1) {
      const ch = rows[y][x]
      if (ch === '.') continue
      const col = ch === 'o' ? outline ?? fill : ch === 'H' ? hi : fill
      px(ctx, ox + x, oy + y, 1, 1, col)
    }
  }
}

export function ensurePropAndItemTextures(scene: Phaser.Scene): void {
  // ── Double-Globe Magical Streetlamp (76x120, grid 38x60) ────
  makePixelTexture(scene, 'o:lamp-double', 76, 120, (ctx) => {
    pxEllipse(ctx, 19, 56, 8, 3, 'rgba(12, 10, 34, 0.38)')
    px(ctx, 17, 22, 4, 34, '#2d294f')
    px(ctx, 18, 22, 2, 34, '#4c4680')
    px(ctx, 15, 52, 8, 4, '#2d294f')
    // Crossbar
    px(ctx, 8, 20, 22, 3, '#3c3669')
    // Two glowing globes
    for (const gx of [9, 29]) {
      pxCircle(ctx, gx, 16, 6, '#a5f3fc')
      pxCircle(ctx, gx, 16, 4, '#e0f2fe')
      px(ctx, gx - 1, 14, 2, 2, '#ffffff')
      px(ctx, gx - 3, 21, 6, 2, '#3c3669')
    }
  })

  // ── String-Light Pole with Pink & White Bulbs (60x130, grid 30x65) ──
  makePixelTexture(scene, 'o:lamp-string', 60, 130, (ctx) => {
    pxEllipse(ctx, 15, 61, 7, 3, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 14, 8, 3, 53, '#342c54')
    px(ctx, 12, 6, 7, 3, '#524580')
    // Spiral string lights wrapping the pole
    const bulbs: Array<[number, number, string]> = [
      [11, 14, '#f9a8d4'],
      [18, 19, '#fef9c3'],
      [10, 25, '#f472b6'],
      [19, 31, '#e0f2fe'],
      [11, 37, '#f9a8d4'],
      [18, 43, '#fef9c3'],
      [12, 49, '#f472b6'],
    ]
    bulbs.forEach(([bx, by, col]) => {
      pxCircle(ctx, bx, by, 2, col)
      px(ctx, bx, by, 1, 1, '#ffffff')
    })
  })

  // ── Ornate Triple-Candle Streetlamp (64x112, grid 32x56) ────
  makePixelTexture(scene, 'o:lamp-candle', 64, 112, (ctx) => {
    pxEllipse(ctx, 16, 52, 7, 3, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 15, 22, 3, 30, '#272347')
    px(ctx, 13, 49, 7, 4, '#3a3466')
    px(ctx, 8, 22, 17, 2, '#3a3466')
    for (const [cx, cy] of [[9, 17], [16, 13], [23, 17]]) {
      px(ctx, cx - 1, cy, 3, 5, '#f3e8ff')
      px(ctx, cx, cy - 3, 2, 3, '#f472b6')
      px(ctx, cx, cy - 2, 1, 2, '#fef08a')
    }
  })

  makePixelTexture(scene, 'o:lamp', 48, 104, (ctx) => {
    pxEllipse(ctx, 12, 48, 6, 2, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 11, 18, 3, 30, '#322b52')
    pxCircle(ctx, 12, 13, 5, '#c4b5fd')
    pxCircle(ctx, 12, 13, 3, '#fef9c3')
    px(ctx, 8, 8, 8, 2, '#4c437a')
  })

  // ── Animated Stone Ring Campfire (64x56, grid 32x28) ────────
  for (let frame = 0; frame < 2; frame += 1) {
    makePixelTexture(scene, `o:campfire-${frame}`, 64, 56, (ctx) => {
      pxEllipse(ctx, 16, 22, 12, 5, 'rgba(12, 10, 34, 0.38)')
      // Stone ring
      for (const [sx, sy] of [
        [7, 21], [11, 23], [16, 24], [21, 23], [24, 21],
        [8, 18], [23, 18], [13, 16], [19, 16],
      ]) {
        pxCircle(ctx, sx, sy, 2, '#6470a6')
        px(ctx, sx - 1, sy - 1, 2, 1, '#8c98cf')
      }
      // Logs
      px(ctx, 11, 18, 10, 3, '#5c3b54')
      px(ctx, 13, 17, 6, 3, '#784d6d')
      // Animated flames
      const shift = frame === 0 ? 0 : 1
      px(ctx, 12, 11 + shift, 8, 8, '#f97316')
      px(ctx, 13 + shift, 7, 5, 10, '#fbbf24')
      px(ctx, 15 - shift, 9, 3, 7, '#fef08a')
      px(ctx, 16, 4 + shift, 2, 3, '#fde047')
    })
  }

  // ── Animated Bubbling Witch Cauldron (64x58, grid 32x29) ────
  for (let frame = 0; frame < 2; frame += 1) {
    makePixelTexture(scene, `o:cauldron-${frame}`, 64, 58, (ctx) => {
      pxEllipse(ctx, 16, 25, 11, 4, 'rgba(12, 10, 34, 0.4)')
      pxEllipse(ctx, 16, 18, 11, 8, '#282545')
      pxEllipse(ctx, 15, 17, 9, 6, '#39345e')
      // Rim & glowing brew
      pxEllipse(ctx, 16, 11, 10, 4, '#4c4678')
      pxEllipse(ctx, 16, 11, 8, 3, '#a855f7')
      pxEllipse(ctx, 16, 11, 5, 2, '#e9d5ff')
      // Animated bubbles
      px(ctx, 13 + frame * 2, 7 - frame, 2, 2, '#c4b5fd')
      px(ctx, 19 - frame * 2, 6 + frame, 2, 2, '#f9a8d4')
    })
  }

  // ── Stargazing Telescope (64x72, grid 32x36) ────────────────
  makePixelTexture(scene, 'o:telescope', 64, 72, (ctx) => {
    pxEllipse(ctx, 16, 32, 9, 3, 'rgba(12, 10, 34, 0.35)')
    // Tripod legs
    px(ctx, 10, 18, 2, 14, '#5c3b54')
    px(ctx, 15, 18, 2, 15, '#4a2f44')
    px(ctx, 20, 18, 2, 14, '#5c3b54')
    // Brass/violet tube tilted upward-left
    for (let i = 0; i < 14; i += 1) {
      px(ctx, 8 + i, 10 + Math.floor(i * 0.6), 4, 4, i < 4 ? '#f472b6' : '#8b5cf6')
      px(ctx, 8 + i, 10 + Math.floor(i * 0.6), 3, 2, '#c4b5fd')
    }
    px(ctx, 7, 9, 3, 5, '#fde047')
  })

  // ── Cozy Picnic Cushions, Lantern & Potions (96x74, grid 48x37) ──
  makePixelTexture(scene, 'o:cushions', 96, 74, (ctx) => {
    // Cushions
    for (const [cx, cy, c1, c2] of [
      [14, 18, '#db5c8c', '#f472b6'],
      [30, 15, '#c04b7c', '#f9a8d4'],
      [25, 27, '#e15b8c', '#fbcfe8'],
    ] as const) {
      px(ctx, cx - 7, cy - 4, 14, 9, c1)
      px(ctx, cx - 6, cy - 3, 12, 6, c2)
      px(ctx, cx, cy, 2, 2, '#fff1f2')
    }
    // Small glowing potions & lantern
    px(ctx, 6, 12, 4, 6, '#38bdf8')
    px(ctx, 7, 10, 2, 2, '#e0f2fe')
    px(ctx, 11, 13, 4, 5, '#f472b6')
    px(ctx, 36, 22, 5, 7, '#f59e0b')
    px(ctx, 37, 24, 3, 4, '#fef08a')
  })

  // ── Wizard Hat on Wooden Stand (44x68, grid 22x34) ──────────
  makePixelTexture(scene, 'o:hat-stand', 44, 68, (ctx) => {
    pxEllipse(ctx, 11, 30, 6, 2, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 10, 16, 2, 14, '#5c3b54')
    px(ctx, 7, 28, 8, 2, '#784d6d')
    px(ctx, 4, 15, 14, 3, '#312b5c')
    px(ctx, 6, 12, 10, 3, '#a855f7')
    px(ctx, 8, 7, 6, 5, '#3b336e')
    px(ctx, 10, 4, 4, 3, '#4c428a')
  })

  // ── Cute White Flamingo Ornament (44x62, grid 22x31) ─────────
  makePixelTexture(scene, 'o:flamingo', 44, 62, (ctx) => {
    pxEllipse(ctx, 11, 28, 5, 2, 'rgba(12, 10, 34, 0.3)')
    px(ctx, 10, 18, 1, 10, '#f472b6')
    px(ctx, 12, 19, 1, 9, '#f472b6')
    pxEllipse(ctx, 12, 16, 5, 4, '#f8fafc')
    px(ctx, 7, 9, 2, 7, '#f1f5f9')
    px(ctx, 6, 7, 4, 3, '#ffffff')
    px(ctx, 4, 8, 2, 2, '#fb7185')
  })

  // ── Wooden Birdhouse (52x86, grid 26x43) ────────────────────
  makePixelTexture(scene, 'o:birdhouse', 52, 86, (ctx) => {
    pxEllipse(ctx, 13, 39, 6, 2, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 12, 22, 2, 17, '#5c3b54')
    px(ctx, 7, 10, 12, 12, '#e2d7f5')
    px(ctx, 5, 8, 16, 4, '#3d63ad')
    px(ctx, 8, 5, 10, 4, '#5a82cf')
    pxCircle(ctx, 13, 15, 2, '#282040')
  })

  // ── Decorative Painted Pot (46x46, grid 23x23) ──────────────
  makePixelTexture(scene, 'o:pot', 46, 46, (ctx) => {
    pxEllipse(ctx, 11, 20, 7, 2, 'rgba(12, 10, 34, 0.3)')
    pxEllipse(ctx, 11, 14, 7, 6, '#9d436e')
    px(ctx, 7, 7, 8, 3, '#c45b88')
    px(ctx, 6, 13, 10, 2, '#f9a8d4')
  })

  // ── Floating White Moon-Balloon (52x84, grid 26x42) ─────────
  makePixelTexture(scene, 'o:balloon', 52, 84, (ctx) => {
    px(ctx, 13, 21, 1, 19, '#cbd5e1')
    pxCircle(ctx, 13, 12, 9, '#e2e8f0')
    pxCircle(ctx, 12, 11, 8, '#f8fafc')
    px(ctx, 8, 7, 3, 3, '#ffffff')
  })

  // ── Heart-Carved Purple/Pink Bench (96x60, grid 48x30) ──────
  makePixelTexture(scene, 'o:heart-bench', 96, 60, (ctx) => {
    pxEllipse(ctx, 24, 26, 18, 4, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 6, 8, 36, 9, '#9d4edd')
    px(ctx, 8, 9, 32, 7, '#c084fc')
    px(ctx, 22, 10, 4, 4, '#fbcfe8')
    px(ctx, 5, 17, 38, 5, '#e879f9')
    px(ctx, 8, 22, 4, 5, '#581c87')
    px(ctx, 36, 22, 4, 5, '#581c87')
  })

  makePixelTexture(scene, 'o:bench', 96, 56, (ctx) => {
    pxEllipse(ctx, 24, 24, 18, 4, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 6, 9, 36, 7, '#7a4d6d')
    px(ctx, 6, 17, 36, 4, '#9c688d')
    px(ctx, 9, 21, 4, 5, '#4f3247')
    px(ctx, 35, 21, 4, 5, '#4f3247')
  })

  // ── Glowing Signpost (64x76, grid 32x38) ────────────────────
  makePixelTexture(scene, 'o:sign', 64, 76, (ctx) => {
    pxEllipse(ctx, 16, 35, 7, 2, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 15, 20, 3, 15, '#5c3b54')
    px(ctx, 6, 7, 20, 14, '#3b2559')
    px(ctx, 7, 8, 18, 12, '#6d44a6')
    px(ctx, 10, 11, 12, 6, '#e9d5ff')
    px(ctx, 14, 13, 4, 3, '#c026d3')
  })

  // ── Collectibles & Personal Items ───────────────────────────
  makePixelTexture(scene, 'o:heart', 40, 40, (ctx) => {
    drawPixelHeart(ctx, 5, 5, '#f472b6', '#fdf2f8', '#9d174d')
  })

  makePixelTexture(scene, 'o:star', 44, 44, (ctx) => {
    px(ctx, 10, 2, 2, 18, '#fde047')
    px(ctx, 2, 10, 18, 2, '#fde047')
    px(ctx, 6, 6, 10, 10, '#fef08a')
    px(ctx, 9, 9, 4, 4, '#ffffff')
  })

  const flowerCols: Array<[string, string]> = [
    ['#f472b6', '#fef08a'],
    ['#fbbf24', '#fffbeb'],
    ['#f8fafc', '#fde047'],
    ['#c084fc', '#fef9c3'],
    ['#fb7185', '#fef08a'],
    ['#93c5fd', '#ffffff'],
  ]
  flowerCols.forEach(([petal, center], idx) => {
    makePixelTexture(scene, `o:flower-${idx}`, 40, 44, (ctx) => {
      px(ctx, 9, 12, 2, 9, '#397882')
      px(ctx, 7, 16, 2, 2, '#4ba39e')
      px(ctx, 11, 15, 2, 2, '#4ba39e')
      pxCircle(ctx, 10, 7, 3, petal)
      pxCircle(ctx, 6, 10, 3, petal)
      pxCircle(ctx, 14, 10, 3, petal)
      pxCircle(ctx, 10, 13, 3, petal)
      px(ctx, 9, 9, 2, 2, center)
    })
  })

  // Polaroid / Photo collectible (also used for uploaded photos!)
  makePixelTexture(scene, 'o:photo', 56, 64, (ctx) => {
    px(ctx, 5, 5, 20, 24, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 3, 3, 20, 24, '#faf5ff')
    px(ctx, 5, 5, 16, 14, '#4f6ee6')
    px(ctx, 8, 8, 4, 4, '#f9a8d4')
    px(ctx, 5, 14, 16, 5, '#3b787d')
    px(ctx, 11, 21, 4, 3, '#f472b6')
  })

  // Sealed Letter Envelope
  makePixelTexture(scene, 'o:letter', 52, 44, (ctx) => {
    px(ctx, 4, 5, 20, 14, 'rgba(12, 10, 34, 0.3)')
    px(ctx, 2, 3, 20, 14, '#fef3c7')
    px(ctx, 2, 3, 20, 2, '#f9a8d4')
    px(ctx, 2, 15, 20, 2, '#f9a8d4')
    px(ctx, 10, 8, 4, 4, '#e11d48')
  })

  // Hidden Message Scroll / Note
  makePixelTexture(scene, 'o:note', 48, 48, (ctx) => {
    px(ctx, 6, 6, 14, 14, 'rgba(12, 10, 34, 0.3)')
    px(ctx, 5, 4, 14, 14, '#e0e7ff')
    px(ctx, 4, 4, 16, 3, '#c4b5fd')
    px(ctx, 4, 16, 16, 3, '#c4b5fd')
    px(ctx, 7, 9, 10, 2, '#6366f1')
    px(ctx, 7, 13, 7, 2, '#8b5cf6')
  })

  // Special Gift Box
  makePixelTexture(scene, 'o:gift', 52, 52, (ctx) => {
    px(ctx, 5, 9, 18, 15, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 4, 8, 18, 14, '#f472b6')
    px(ctx, 3, 7, 20, 5, '#ec4899')
    px(ctx, 11, 7, 4, 15, '#fef08a')
    px(ctx, 8, 4, 4, 3, '#fef08a')
    px(ctx, 14, 4, 4, 3, '#fef08a')
  })

  // Puzzle Tablet
  makePixelTexture(scene, 'o:puzzle', 56, 60, (ctx) => {
    px(ctx, 5, 5, 19, 22, '#6d44a6')
    px(ctx, 7, 7, 15, 18, '#ede9fe')
    px(ctx, 12, 7, 2, 18, '#a78bfa')
    px(ctx, 7, 15, 15, 2, '#a78bfa')
    px(ctx, 13, 14, 3, 3, '#f472b6')
  })

  // Secret Keepsake Crystal
  makePixelTexture(scene, 'o:secret', 44, 48, (ctx) => {
    px(ctx, 9, 3, 4, 18, '#f0abfc')
    px(ctx, 6, 7, 10, 10, '#c084fc')
    px(ctx, 9, 8, 3, 6, '#ffffff')
  })

  // ── Animated Butterflies, Petals, Sparkles, Glow Halo ──────
  for (let frame = 0; frame < 2; frame += 1) {
    makePixelTexture(scene, `o:butterfly-${frame}`, 28, 24, (ctx) => {
      const wingW = frame === 0 ? 5 : 2
      px(ctx, 6 - wingW, 4, wingW, 6, '#f9a8d4')
      px(ctx, 8, 4, wingW, 6, '#f9a8d4')
      px(ctx, 7, 3, 1, 7, '#6b21a8')
    })
  }
  makePixelTexture(scene, 'o:butterfly', 28, 24, (ctx) => {
    px(ctx, 2, 4, 5, 6, '#f9a8d4')
    px(ctx, 8, 4, 5, 6, '#f9a8d4')
    px(ctx, 7, 3, 1, 7, '#6b21a8')
  })

  makePixelTexture(scene, 'o:petal', 16, 16, (ctx) => {
    px(ctx, 2, 3, 4, 2, '#fbcfe8')
    px(ctx, 3, 2, 3, 2, '#f472b6')
  })

  makePixelTexture(scene, 'o:sparkle', 20, 20, (ctx) => {
    px(ctx, 4, 1, 2, 8, '#e0f2fe')
    px(ctx, 1, 4, 8, 2, '#e0f2fe')
    px(ctx, 4, 4, 2, 2, '#ffffff')
  })

  // Soft radial light halo (used for additive streetlight & mushroom glow)
  if (!scene.textures.exists('o:glow-halo')) {
    const tex = scene.textures.createCanvas('o:glow-halo', 128, 128)
    if (tex) {
      const ctx = tex.getContext()
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62)
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.72)')
      grad.addColorStop(0.4, 'rgba(200, 190, 255, 0.30)')
      grad.addColorStop(1, 'rgba(140, 120, 255, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 128, 128)
      tex.refresh()
    }
  }
}

/** Generate a crisp 64x64 pixel-art tileset for Phaser Tilemap ground/paths/water. */
export function ensureWorldTileset(
  scene: Phaser.Scene,
  areaId: string,
  palette: AreaPalette,
): string {
  const key = `tiles:${areaId}`
  // 8 tiles x 64px = 512x64
  // 0: grass, 1: grassAlt, 2: grassFlowers, 3: path, 4: pathStone, 5: bed, 6: hedge, 7: water
  makePixelTexture(scene, key, 512, 64, (ctx) => {
    const random = rng(areaId.length * 131 + 17)
    const grass = hex(palette.grass)
    const grassAlt = hex(palette.grassAlt)
    const grassDark = hex(palette.grassDark)
    const path = hex(palette.path)
    const pathEdge = hex(palette.pathEdge)
    const bed = hex(palette.bed)
    const hedge = hex(palette.hedge)
    const water = hex(palette.water)
    const waterAlt = hex(palette.waterAlt)

    // Tile 0 & 1: grass variants
    for (let t = 0; t < 3; t += 1) {
      const ox = t * 32
      px(ctx, ox, 0, 32, 32, t === 1 ? grassAlt : grass)
      for (let i = 0; i < 16; i += 1) {
        const bx = ox + Math.floor(random() * 30)
        const by = Math.floor(random() * 30)
        px(ctx, bx, by, 1, 2, grassDark)
      }
      if (t === 2) {
        // Tiny twinkling twilight grass flowers
        for (let f = 0; f < 5; f += 1) {
          const fx = ox + 3 + Math.floor(random() * 26)
          const fy = 3 + Math.floor(random() * 26)
          px(ctx, fx, fy, 2, 2, f % 2 === 0 ? '#f9a8d4' : '#c7d2fe')
        }
      }
    }

    // Tile 3: Soft cobblestone / lavender path
    px(ctx, 96, 0, 32, 32, path)
    for (let i = 0; i < 12; i += 1) {
      px(
        ctx,
        98 + Math.floor(random() * 26),
        2 + Math.floor(random() * 26),
        3,
        2,
        pathEdge,
      )
    }

    // Tile 4: Stone stepping paver tile
    px(ctx, 128, 0, 32, 32, grass)
    px(ctx, 132, 4, 24, 24, pathEdge)
    px(ctx, 133, 5, 22, 21, path)
    px(ctx, 135, 7, 6, 3, '#c7d2fe')

    // Tile 5: Flower garden soil bed
    px(ctx, 160, 0, 32, 32, bed)
    for (let i = 0; i < 8; i += 1) {
      const fx = 163 + Math.floor(random() * 24)
      const fy = 3 + Math.floor(random() * 24)
      px(ctx, fx, fy, 3, 3, i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#fde68a' : '#e0e7ff')
    }

    // Tile 6: Flowering bush hedge tile
    px(ctx, 192, 0, 32, 32, hedge)
    px(ctx, 194, 2, 28, 24, '#38707d')
    for (let i = 0; i < 10; i += 1) {
      px(
        ctx,
        195 + Math.floor(random() * 24),
        4 + Math.floor(random() * 22),
        2,
        2,
        i % 2 === 0 ? '#f8fafc' : '#f9a8d4',
      )
    }

    // Tile 7: Magical water tile
    px(ctx, 224, 0, 32, 32, water)
    for (let i = 0; i < 6; i += 1) {
      px(
        ctx,
        227 + Math.floor(random() * 22),
        4 + Math.floor(random() * 24),
        5,
        1,
        waterAlt,
      )
    }
  })
  return key
}
