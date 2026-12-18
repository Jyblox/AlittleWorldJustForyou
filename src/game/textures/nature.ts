import type Phaser from 'phaser'
import { hex, makePixelTexture, px, pxCircle, pxEllipse, rng } from '../pixelArt'
import type { AreaPalette } from '../types'

function drawPixelTree(
  ctx: CanvasRenderingContext2D,
  seed: number,
  trunkCol: string,
  trunkHi: string,
  darkCol: string,
  midCol: string,
  hiCol: string,
  blossomDot?: string,
): void {
  const random = rng(seed)
  // Grid: 75x85 at PX=2 => 150x170
  pxEllipse(ctx, 37, 79, 18, 5, 'rgba(12, 10, 34, 0.42)')
  // Trunk & roots
  px(ctx, 32, 46, 11, 33, trunkCol)
  px(ctx, 34, 46, 4, 33, trunkHi)
  px(ctx, 29, 75, 17, 4, trunkCol)

  // Layered canopy blobs
  const blobs: Array<[number, number, number, number]> = [
    [37, 31, 24, 21],
    [20, 39, 16, 15],
    [54, 39, 16, 15],
    [26, 20, 16, 14],
    [48, 20, 16, 14],
    [37, 13, 15, 12],
  ]
  blobs.forEach(([x, y, rx, ry]) => {
    pxEllipse(ctx, x, y + 3, rx, ry, darkCol)
  })
  blobs.forEach(([x, y, rx, ry]) => {
    pxEllipse(ctx, x, y, rx - 1, ry - 1, midCol)
  })
  // Highlight leaf clusters on upper-left of puffs
  blobs.forEach(([x, y, rx, ry]) => {
    pxEllipse(ctx, x - 3, y - 3, Math.max(4, rx - 7), Math.max(4, ry - 7), hiCol)
  })

  // Crisp pixel leaf / petal texture dither
  for (let i = 0; i < 42; i += 1) {
    const lx = 14 + Math.floor(random() * 46)
    const ly = 10 + Math.floor(random() * 40)
    const col = i % 3 === 0 ? hiCol : i % 3 === 1 ? darkCol : blossomDot ?? hiCol
    px(ctx, lx, ly, 2, 2, col)
  }
}

export function ensureNatureTextures(
  scene: Phaser.Scene,
  areaId: string,
  palette: AreaPalette,
): void {
  const canopy = hex(palette.canopy)
  const canopyAlt = hex(palette.canopyAlt)
  const trunk = hex(palette.trunk)
  const path = hex(palette.path)
  const water = hex(palette.water)
  const glow = hex(palette.glow)

  // ── Pink Cherry Blossom Tree (matching reference!) ──────────
  makePixelTexture(scene, 'tree:cherry', 150, 170, (ctx) => {
    drawPixelTree(
      ctx,
      101,
      '#4f324d',
      '#734b6e',
      '#c74b83',
      '#f47bb3',
      '#ffb8d8',
      '#ffe4f0',
    )
  })

  // ── Deep Indigo / Blue Night Tree ───────────────────────────
  makePixelTexture(scene, 'tree:night', 150, 170, (ctx) => {
    drawPixelTree(
      ctx,
      202,
      '#3a2a4d',
      '#594173',
      '#1d2f6b',
      '#2d4996',
      '#4c6ec7',
      '#7c9df0',
    )
  })

  // ── Dreamy Lavender Blossom Tree ────────────────────────────
  makePixelTexture(scene, 'tree:lavender', 150, 170, (ctx) => {
    drawPixelTree(
      ctx,
      303,
      '#443054',
      '#64487a',
      '#62479e',
      '#8b6cd4',
      '#c4b5fd',
      '#ede9fe',
    )
  })

  // ── Small Teal-Indigo Pine Bush / Tree ──────────────────────
  makePixelTexture(scene, 'tree:pine', 96, 116, (ctx) => {
    pxEllipse(ctx, 24, 53, 12, 4, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 21, 44, 6, 10, '#4a3047')
    for (let layer = 0; layer < 4; layer += 1) {
      const y = 38 - layer * 9
      const w = 16 - layer * 3
      pxEllipse(ctx, 24, y, w, 7, '#1d4559')
      pxEllipse(ctx, 24, y - 2, w - 2, 5, '#2b6778')
      pxEllipse(ctx, 22, y - 4, Math.max(3, w - 6), 3, '#438fa1')
    }
  })

  // ── Area-themed fallback tree ────────────────────────────────
  makePixelTexture(scene, `tree:${areaId}`, 150, 170, (ctx) => {
    drawPixelTree(
      ctx,
      areaId.length * 79,
      trunk,
      '#78597a',
      '#243673',
      canopy,
      canopyAlt,
    )
  })

  // ── Giant Red-Spotted Toadstool Mushroom (from reference!) ──
  makePixelTexture(scene, 'o:giant-mushroom', 88, 96, (ctx) => {
    pxEllipse(ctx, 22, 43, 14, 4, 'rgba(12, 10, 34, 0.38)')
    // Thick cream-lavender stem
    px(ctx, 17, 24, 10, 20, '#e2d5eb')
    px(ctx, 19, 24, 4, 20, '#f6effc')
    // Big red-coral dome cap
    pxEllipse(ctx, 22, 18, 18, 12, '#be2849')
    pxEllipse(ctx, 22, 16, 16, 10, '#e13b5c')
    pxEllipse(ctx, 20, 13, 11, 6, '#f45d79')
    // White spots
    for (const [sx, sy, r] of [[14, 14, 3], [24, 11, 3], [30, 17, 2], [18, 21, 2]]) {
      pxCircle(ctx, sx, sy, r, '#fff5f7')
    }
  })

  // ── Glowing Night Mushroom Cluster ──────────────────────────
  makePixelTexture(scene, 'o:glow-mushroom', 56, 52, (ctx) => {
    pxEllipse(ctx, 14, 23, 10, 3, 'rgba(12, 10, 34, 0.35)')
    // Tall cyan mushroom
    px(ctx, 9, 13, 3, 10, '#c7d2fe')
    pxEllipse(ctx, 10, 11, 6, 4, '#22d3ee')
    px(ctx, 8, 9, 3, 2, '#a5f3fc')
    // Medium pink mushroom
    px(ctx, 18, 16, 3, 8, '#fbcfe8')
    pxEllipse(ctx, 19, 14, 5, 3, '#f472b6')
    px(ctx, 17, 13, 2, 1, '#fdf2f8')
    // Tiny sprout
    px(ctx, 14, 19, 2, 4, '#e0e7ff')
    pxEllipse(ctx, 15, 18, 3, 2, '#a78bfa')
  })

  makePixelTexture(scene, `o:mushroom:${areaId}`, 56, 60, (ctx) => {
    pxEllipse(ctx, 14, 26, 9, 3, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 11, 16, 6, 11, '#e8dcf5')
    pxEllipse(ctx, 14, 14, 11, 7, '#db4d75')
    px(ctx, 8, 11, 3, 3, '#fff5f8')
    px(ctx, 17, 10, 2, 2, '#fff5f8')
  })

  // ── Raised Wooden Flower Planter Box ─────────────────────────
  makePixelTexture(scene, 'o:planter', 96, 56, (ctx) => {
    px(ctx, 4, 20, 40, 6, 'rgba(12, 10, 34, 0.32)')
    px(ctx, 4, 10, 40, 13, '#5c3b54')
    px(ctx, 5, 11, 38, 10, '#784d6d')
    px(ctx, 4, 9, 40, 3, '#9c688d')
    // Lush dark green leaves & white/pink flowers
    px(ctx, 6, 6, 36, 5, '#2b616e')
    for (let x = 8; x < 40; x += 5) {
      px(ctx, x, 4 + (x % 2), 3, 3, x % 10 === 0 ? '#f472b6' : '#f8fafc')
      px(ctx, x + 1, 5 + (x % 2), 1, 1, '#fde047')
    }
  })

  // ── Mossy Night Rocks ───────────────────────────────────────
  makePixelTexture(scene, 'o:rock', 72, 52, (ctx) => {
    pxEllipse(ctx, 18, 22, 15, 4, 'rgba(12, 10, 34, 0.38)')
    pxEllipse(ctx, 15, 16, 11, 8, '#4a5587')
    pxEllipse(ctx, 14, 14, 9, 6, '#6572ab')
    pxEllipse(ctx, 25, 18, 7, 5, '#556196')
    px(ctx, 9, 10, 6, 3, '#8391cc')
    // Tiny moss & blossom
    px(ctx, 19, 13, 5, 3, '#316a75')
    px(ctx, 21, 12, 2, 2, '#f472b6')
  })

  // ── Lily Pad & Glowing Pink Lotus ───────────────────────────
  makePixelTexture(scene, 'o:pond-lotus', 64, 48, (ctx) => {
    pxEllipse(ctx, 16, 14, 11, 6, '#276b69')
    pxEllipse(ctx, 15, 13, 9, 4, '#388f87')
    px(ctx, 21, 13, 5, 2, '#5a6ee1')
    // Pink lotus flower
    px(ctx, 12, 8, 8, 5, '#f472b6')
    px(ctx, 13, 6, 6, 4, '#f9a8d4')
    px(ctx, 15, 5, 2, 3, '#fdf2f8')
    px(ctx, 15, 9, 2, 2, '#fde047')
  })

  // ── Pink-Purple Cushioned Stepping Pads (from reference!) ───
  makePixelTexture(scene, 'o:stepping-pads', 96, 68, (ctx) => {
    const pads = [[4, 10], [24, 6], [10, 20], [30, 18]]
    pads.forEach(([x, y]) => {
      px(ctx, x, y + 2, 14, 9, '#5e3c69')
      px(ctx, x, y, 14, 8, '#a668a8')
      px(ctx, x + 2, y + 1, 10, 5, '#c988c9')
    })
  })

  // ── Boat, Crystal, Log (pixel-art updates) ──────────────────
  makePixelTexture(scene, `o:boat:${areaId}`, 112, 76, (ctx) => {
    pxEllipse(ctx, 28, 32, 23, 5, water)
    px(ctx, 8, 19, 40, 10, '#6b425e')
    px(ctx, 12, 26, 32, 5, '#4d2d44')
    px(ctx, 10, 20, 36, 3, '#966183')
    // Sail
    px(ctx, 27, 4, 2, 16, '#e2d7f5')
    for (let i = 0; i < 12; i += 1) {
      px(ctx, 29, 5 + i, Math.min(12, i + 2), 1, '#fce7f3')
    }
    void path
  })

  makePixelTexture(scene, `o:crystal:${areaId}`, 80, 110, (ctx) => {
    pxEllipse(ctx, 20, 50, 12, 4, 'rgba(12, 10, 34, 0.35)')
    for (let i = 0; i < 20; i += 1) {
      const w = Math.max(2, Math.floor((i < 10 ? i + 2 : 20 - i) * 1.1))
      px(ctx, 20 - Math.floor(w / 2), 12 + i * 2, w, 2, i % 2 ? '#c084fc' : '#e879f9')
      px(ctx, 20 - Math.floor(w / 2), 12 + i * 2, Math.max(1, Math.floor(w / 2)), 2, '#f5d0fe')
    }
    px(ctx, 18, 22, 2, 6, '#ffffff')
    void glow
  })

  makePixelTexture(scene, `o:log:${areaId}`, 108, 56, (ctx) => {
    pxEllipse(ctx, 27, 23, 21, 4, 'rgba(12, 10, 34, 0.35)')
    px(ctx, 6, 9, 42, 13, '#5c3b54')
    px(ctx, 8, 10, 38, 9, '#7a4e6d')
    px(ctx, 7, 10, 5, 11, '#b88ba8')
    px(ctx, 32, 7, 8, 4, '#2f6e62')
    px(ctx, 35, 6, 2, 2, '#f472b6')
  })
}
