import type Phaser from 'phaser'
import { hex, makePixelTexture, px, pxCircle, pxEllipse } from '../pixelArt'
import type { AreaPalette } from '../types'

export function ensureArchitectureTextures(
  scene: Phaser.Scene,
  areaId: string,
  palette: AreaPalette,
): void {
  const trunk = hex(palette.trunk)
  const glow = hex(palette.glow)

  // ── Cozy Purple-Roof Fantasy House (240x260, grid 120x130) ──
  makePixelTexture(scene, `o:house:${areaId}`, 240, 260, (ctx) => {
    // Ground shadow
    pxEllipse(ctx, 60, 118, 46, 10, 'rgba(14, 12, 36, 0.45)')

    // Lower plaster story (left face + front-right face for isometric charm)
    px(ctx, 20, 66, 42, 46, '#d9c2de')
    px(ctx, 20, 66, 4, 46, '#bda2c7')
    px(ctx, 62, 66, 38, 46, '#ebd7ee')
    // Lower stone foundation trim
    px(ctx, 19, 106, 82, 7, '#645c8f')
    px(ctx, 20, 108, 80, 3, '#7b73a8')

    // Round dark arched window on left face
    pxCircle(ctx, 40, 86, 9, '#4c3a69')
    pxCircle(ctx, 40, 86, 7, '#1d1c3a')
    px(ctx, 39, 79, 2, 14, '#5e4b82')
    px(ctx, 33, 85, 14, 2, '#5e4b82')
    // Tiny glow glint inside window
    px(ctx, 36, 82, 2, 2, '#a5b4fc')
    // Window flower box
    px(ctx, 30, 96, 20, 5, '#6b455e')
    px(ctx, 32, 94, 4, 3, '#f472b6')
    px(ctx, 38, 93, 4, 3, '#fbcfe8')
    px(ctx, 44, 94, 4, 3, '#93c5fd')

    // Arched glowing purple door on front-right wall
    px(ctx, 73, 80, 18, 32, '#4a2b69')
    pxEllipse(ctx, 82, 81, 9, 7, '#4a2b69')
    px(ctx, 75, 82, 14, 30, '#8b3fb8')
    pxEllipse(ctx, 82, 83, 7, 5, '#a855f7')
    // Door inner panels & warm rune glow
    px(ctx, 81, 82, 2, 28, '#581c87')
    px(ctx, 77, 94, 3, 4, '#f0abfc')
    px(ctx, 84, 94, 3, 4, '#f0abfc')
    px(ctx, 86, 98, 2, 2, '#fde047')
    // Stone doorstep
    px(ctx, 71, 112, 22, 4, '#8d83b5')

    // Small lantern beside door
    px(ctx, 66, 84, 3, 6, '#362647')
    px(ctx, 65, 86, 5, 5, '#f9a8d4')
    px(ctx, 66, 87, 3, 3, '#fef08a')

    // Upper purple wooden story
    px(ctx, 20, 38, 42, 28, '#59337d')
    px(ctx, 62, 34, 38, 32, '#73449e')
    // Timber corner posts & balcony beam
    px(ctx, 18, 63, 86, 4, '#472563')
    px(ctx, 60, 34, 4, 32, '#472563')
    px(ctx, 98, 34, 4, 32, '#472563')
    // Balcony railing on right
    px(ctx, 62, 60, 42, 3, '#8e55b5')
    for (let rx = 64; rx <= 100; rx += 6) {
      px(ctx, rx, 56, 2, 7, '#59337d')
    }

    // Moon-phases banner on left upper wall
    px(ctx, 28, 44, 24, 15, '#432561')
    px(ctx, 29, 45, 22, 13, '#6d44a6')
    // Three moon phases (crescent, full, crescent)
    pxCircle(ctx, 34, 51, 2, '#f5d0fe')
    px(ctx, 33, 50, 2, 2, '#6d44a6')
    pxCircle(ctx, 40, 51, 3, '#fae8ff')
    pxCircle(ctx, 46, 51, 2, '#f5d0fe')
    px(ctx, 47, 50, 2, 2, '#6d44a6')

    // Glowing pink/violet lightning diamond window on gable
    px(ctx, 73, 40, 16, 16, '#381a54')
    px(ctx, 75, 42, 12, 12, '#c026d3')
    px(ctx, 77, 44, 8, 8, '#f472b6')
    // Lightning bolt highlight
    px(ctx, 81, 43, 3, 4, '#fdf4ff')
    px(ctx, 78, 47, 6, 2, '#fdf4ff')
    px(ctx, 79, 49, 3, 4, '#fdf4ff')

    // Roof spire / crystal orb on right
    px(ctx, 94, 12, 3, 24, '#3d2859')
    pxCircle(ctx, 95, 10, 5, '#6b4ca3')
    pxCircle(ctx, 95, 10, 3, '#c4b5fd')
    px(ctx, 94, 8, 2, 2, '#ffffff')

    // Sloped purple-blue shingled roof
    for (let row = 0; row < 28; row += 1) {
      const y = 10 + row
      const lx = Math.max(12, 46 - Math.floor(row * 1.25))
      const rx = Math.min(104, 50 + Math.floor(row * 1.9))
      px(ctx, lx, y, rx - lx, 1, row % 4 === 0 ? '#2b478a' : '#3d63ad')
      // Gable peak shading on right side
      if (row > 4) {
        const gx = 62 + Math.floor((row - 4) * 0.9)
        if (gx < rx) {
          px(ctx, gx, y, rx - gx, 1, row % 3 === 0 ? '#554396' : '#6e52b5')
        }
      }
    }
    // Shingle texture dots
    for (let sy = 14; sy < 36; sy += 4) {
      for (let sx = 24; sx < 92; sx += 7) {
        if (sx > 46 - (sy - 10) && sx < 52 + (sy - 10) * 1.6) {
          px(ctx, sx, sy, 3, 2, '#5a82cf')
        }
      }
    }
    // Roof ridge trim
    px(ctx, 44, 9, 10, 3, '#233870')

    // Climbing vines & pink blossoms on roof and eaves
    px(ctx, 56, 14, 3, 24, '#2f6e62')
    px(ctx, 53, 20, 4, 18, '#3b8573')
    px(ctx, 48, 34, 6, 10, '#2f6e62')
    px(ctx, 22, 64, 14, 4, '#2f6e62')
    px(ctx, 64, 62, 16, 3, '#3b8573')
    // Tiny pink flowers along vines
    for (const [fx, fy] of [[57, 18], [54, 26], [58, 32], [50, 38], [26, 65], [70, 62], [77, 63]]) {
      px(ctx, fx, fy, 2, 2, '#f472b6')
      px(ctx, fx, fy, 1, 1, '#fbcfe8')
    }
  })

  // ── Secret Heart Shrine (156x160, grid 78x80) ──────────────
  makePixelTexture(scene, 'o:shrine', 156, 160, (ctx) => {
    pxEllipse(ctx, 39, 68, 30, 10, 'rgba(14, 12, 36, 0.42)')
    // Outer stone circle base
    pxEllipse(ctx, 39, 62, 28, 12, '#4c5785')
    pxEllipse(ctx, 39, 59, 26, 10, '#6a78b0')
    // Glowing water pool inside basin
    pxEllipse(ctx, 39, 58, 21, 8, '#6366f1')
    pxEllipse(ctx, 39, 57, 17, 6, '#93c5fd')
    pxEllipse(ctx, 39, 57, 11, 3, '#e0e7ff')
    // Front stone steps
    px(ctx, 31, 69, 16, 5, '#7e8bc4')
    px(ctx, 33, 73, 12, 3, '#616da3')

    // Stone monolith / tablet
    px(ctx, 25, 22, 28, 36, '#505b8a')
    pxEllipse(ctx, 39, 22, 14, 8, '#505b8a')
    px(ctx, 28, 24, 22, 32, '#6d7ab3')
    pxEllipse(ctx, 39, 24, 11, 6, '#6d7ab3')
    // Inner glowing violet shrine recess
    px(ctx, 31, 27, 16, 20, '#8b5cf6')
    pxEllipse(ctx, 39, 27, 8, 4, '#a78bfa')
    // Pixel glowing heart emblem in center
    px(ctx, 34, 32, 4, 4, '#f9a8d4')
    px(ctx, 40, 32, 4, 4, '#f9a8d4')
    px(ctx, 33, 34, 12, 4, '#fbcfe8')
    px(ctx, 35, 38, 8, 3, '#fdf2f8')
    px(ctx, 37, 41, 4, 2, '#ffffff')
    // Mossy tufts on stone sides
    px(ctx, 24, 46, 5, 5, '#3b7375')
    px(ctx, 49, 44, 5, 6, '#3b7375')
    px(ctx, 25, 45, 2, 2, '#f472b6')
    px(ctx, 51, 43, 2, 2, '#f472b6')
  })

  // ── Flower-Covered Rose Arch Gate (168x176, grid 84x88) ─────
  const drawRoseGate = (ctx: CanvasRenderingContext2D, glowing: boolean) => {
    pxEllipse(ctx, 42, 80, 32, 7, 'rgba(14, 12, 36, 0.4)')
    // Wooden pillars
    px(ctx, 14, 34, 9, 46, '#633c56')
    px(ctx, 16, 34, 4, 46, '#825272')
    px(ctx, 61, 34, 9, 46, '#633c56')
    px(ctx, 63, 34, 4, 46, '#825272')
    // Arch frame
    px(ctx, 16, 18, 52, 8, '#633c56')
    px(ctx, 22, 12, 40, 8, '#825272')
    px(ctx, 28, 8, 28, 6, '#633c56')
    // Lattice side bars
    px(ctx, 12, 54, 12, 24, '#543248')
    px(ctx, 60, 54, 12, 24, '#543248')
    // Lush dark green vine foliage
    for (const [vx, vy, rx, ry] of [
      [18, 42, 7, 14],
      [66, 42, 7, 14],
      [24, 22, 10, 9],
      [42, 14, 16, 9],
      [60, 22, 10, 9],
    ]) {
      pxEllipse(ctx, vx, vy, rx, ry, '#285763')
      pxEllipse(ctx, vx, vy - 1, rx - 2, ry - 2, '#397882')
    }
    // Bright pink blossoms covering arch
    const blooms = [
      [17, 36], [20, 28], [26, 20], [34, 14], [42, 11],
      [50, 14], [58, 20], [64, 28], [67, 36], [19, 48], [65, 48],
      [30, 18], [42, 16], [54, 18],
    ]
    blooms.forEach(([bx, by], idx) => {
      pxCircle(ctx, bx, by, 3, idx % 2 === 0 ? '#f472b6' : '#fb7185')
      px(ctx, bx - 1, by - 1, 2, 2, '#fbcfe8')
    })
    if (glowing) {
      // Hanging magical lanterns on gate pillars
      px(ctx, 23, 46, 4, 6, '#fef08a')
      px(ctx, 57, 46, 4, 6, '#fef08a')
    }
  }
  makePixelTexture(scene, 'o:rose-arch', 168, 176, (ctx) => drawRoseGate(ctx, false))
  makePixelTexture(scene, 'o:gate', 168, 176, (ctx) => drawRoseGate(ctx, true))

  // ── Wooden Lake Pier / Bridge with Glowing Lantern (200x160, grid 100x80) ──
  makePixelTexture(scene, `o:dock:${areaId}`, 200, 160, (ctx) => {
    // Water shadow underneath pier
    px(ctx, 18, 42, 66, 32, 'rgba(20, 18, 56, 0.35)')
    // Pier wooden posts into water
    for (const [pxx, pyy] of [[20, 48], [48, 52], [76, 56], [20, 22], [48, 24], [76, 28]]) {
      px(ctx, pxx, pyy, 5, 22, '#4f3247')
      px(ctx, pxx + 1, pyy, 2, 20, '#784e6b')
    }
    // Main deck planks
    px(ctx, 16, 22, 66, 36, '#6e4661')
    for (let x = 18; x < 80; x += 6) {
      px(ctx, x, 24, 4, 32, x % 12 === 0 ? '#8c5a79' : '#7a4d6a')
      px(ctx, x, 54, 4, 2, '#4f3247')
    }
    // Side railings
    px(ctx, 16, 20, 66, 3, '#a16b8b')
    px(ctx, 16, 46, 66, 3, '#a16b8b')
    // Left-front lantern post & warm amber glowing lantern
    px(ctx, 14, 18, 4, 30, '#4f3247')
    px(ctx, 10, 18, 8, 3, '#784e6b')
    px(ctx, 9, 22, 7, 10, '#f59e0b')
    px(ctx, 10, 24, 5, 6, '#fef08a')
    px(ctx, 11, 25, 3, 4, '#ffffff')
    // Pink climbing blossom bush at pier post
    pxCircle(ctx, 22, 26, 5, '#3b787d')
    pxCircle(ctx, 21, 24, 3, '#f9a8d4')
  })

  // ── Arched Wooden Garden Bridge (156x104, grid 78x52) ───────
  makePixelTexture(scene, 'o:bridge-arch', 156, 104, (ctx) => {
    pxEllipse(ctx, 39, 44, 32, 6, 'rgba(18, 16, 44, 0.35)')
    for (let x = 10; x < 68; x += 4) {
      const arc = Math.round(Math.sin(((x - 10) / 58) * Math.PI) * 7)
      px(ctx, x, 22 - arc, 3, 20, x % 8 === 0 ? '#8f5e7d' : '#784c68')
      // Arched top & bottom rails
      px(ctx, x, 14 - arc, 4, 3, '#ad7798')
      px(ctx, x, 36 - arc, 4, 3, '#ad7798')
    }
    // Bridge posts
    for (const [bx, by] of [[10, 16], [38, 9], [66, 16], [10, 34], [38, 27], [66, 34]]) {
      px(ctx, bx, by, 4, 14, '#543248')
    }
  })

  // ── Animated Cliff Waterfall (180x190, grid 90x95) ──────────
  for (let frame = 0; frame < 2; frame += 1) {
    makePixelTexture(scene, `o:waterfall-${frame}`, 180, 190, (ctx) => {
      // Rocky cliff sides
      px(ctx, 8, 10, 22, 74, '#363d6e')
      px(ctx, 12, 12, 16, 68, '#4c5794')
      px(ctx, 60, 10, 22, 74, '#363d6e')
      px(ctx, 62, 12, 16, 68, '#4c5794')
      // Mossy cliff top
      px(ctx, 8, 8, 74, 8, '#3a668a')
      px(ctx, 10, 10, 70, 4, '#548ab0')

      // Cascading magical blue-cyan water
      px(ctx, 28, 12, 34, 72, '#4f6ee6')
      px(ctx, 32, 12, 26, 72, '#7395ff')
      const shift = frame * 6
      for (let y = 14; y < 80; y += 12) {
        const yy = 14 + ((y - 14 + shift) % 66)
        px(ctx, 34, yy, 4, 6, '#bae6fd')
        px(ctx, 45, yy + 3, 5, 7, '#e0f2fe')
        px(ctx, 54, yy + 1, 3, 5, '#bae6fd')
      }
      // Foam pool at bottom
      pxEllipse(ctx, 45, 84, 28, 7, '#6366f1')
      pxEllipse(ctx, 45, 83, 22, 5, frame === 0 ? '#bae6fd' : '#e0f2fe')
      px(ctx, 28 + frame * 3, 79, 6, 3, '#ffffff')
      px(ctx, 52 - frame * 3, 80, 7, 3, '#ffffff')
    })
  }

  // ── Wooden Picket Fences ────────────────────────────────────
  makePixelTexture(scene, 'o:fence-h', 96, 44, (ctx) => {
    px(ctx, 2, 18, 44, 3, 'rgba(14,12,36,0.3)')
    px(ctx, 4, 10, 40, 3, '#8c5a79')
    px(ctx, 4, 16, 40, 2, '#6e4661')
    for (let x = 4; x <= 40; x += 6) {
      px(ctx, x, 5, 4, 15, '#a16b8b')
      px(ctx, x + 1, 4, 2, 2, '#c289aa')
    }
    px(ctx, 14, 17, 6, 3, '#397882')
    px(ctx, 16, 16, 2, 2, '#f472b6')
  })

  makePixelTexture(scene, 'o:fence-v', 36, 96, (ctx) => {
    px(ctx, 6, 4, 5, 42, '#784d6a')
    px(ctx, 7, 4, 3, 40, '#a16b8b')
    for (let y = 6; y <= 40; y += 8) {
      px(ctx, 5, y, 7, 3, '#c289aa')
    }
  })

  // ── Moonlight Fountain & Guardian Statue ────────────────────
  makePixelTexture(scene, 'o:fountain', 152, 140, (ctx) => {
    pxEllipse(ctx, 38, 56, 30, 11, 'rgba(14,12,36,0.4)')
    pxEllipse(ctx, 38, 48, 28, 14, '#566296')
    pxEllipse(ctx, 38, 45, 24, 11, '#7a87bf')
    pxEllipse(ctx, 38, 44, 20, 8, '#6366f1')
    pxEllipse(ctx, 38, 44, 14, 5, '#a5b4fc')
    px(ctx, 34, 20, 8, 24, '#8d99d4')
    pxEllipse(ctx, 38, 20, 10, 4, '#a6b2eb')
    px(ctx, 36, 14, 4, 6, '#bae6fd')
  })

  makePixelTexture(scene, 'o:statue', 80, 120, (ctx) => {
    pxEllipse(ctx, 20, 54, 13, 4, 'rgba(14,12,36,0.35)')
    px(ctx, 10, 44, 20, 10, '#5a669c')
    px(ctx, 14, 24, 12, 20, '#7884bd')
    pxCircle(ctx, 20, 18, 7, '#8d99d4')
    px(ctx, 17, 17, 2, 2, '#3d4570')
    px(ctx, 21, 17, 2, 2, '#3d4570')
    px(ctx, 11, 42, 6, 4, '#3b7375')
  })

  // Keep unused-param clean while preserving areaId signature
  void trunk
  void glow
}
