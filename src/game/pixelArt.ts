import Phaser from 'phaser'

/** Consistent pixel-art cell size in virtual world pixels (1 art pixel = 2x2). */
export const PX = 2

export function hex(value: number): string {
  return `#${value.toString(16).padStart(6, '0')}`
}

export function rng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

/** Create a crisp nearest-neighbor pixel-art canvas texture. */
export function makePixelTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): void {
  if (scene.textures.exists(key)) return
  const texture = scene.textures.createCanvas(key, width, height)
  if (!texture) return
  const ctx = texture.getContext()
  ctx.imageSmoothingEnabled = false
  draw(ctx, width, height)
  texture.refresh()
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST)
}

/** Draw an integer-snapped pixel rectangle in grid units (multiplied by `scale`). */
export function px(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  color: string,
  scale = PX,
): void {
  ctx.fillStyle = color
  ctx.fillRect(
    Math.round(gx) * scale,
    Math.round(gy) * scale,
    Math.round(gw) * scale,
    Math.round(gh) * scale,
  )
}

/** Draw a single pixel in raw canvas pixels snapped to `scale` grid. */
export function dot(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  color: string,
  scale = PX,
): void {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(gx) * scale, Math.round(gy) * scale, scale, scale)
}

/** Draw a pixel-quantized filled ellipse in grid units. */
export function pxEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  scale = PX,
): void {
  ctx.fillStyle = color
  const x0 = Math.floor(cx - rx)
  const x1 = Math.ceil(cx + rx)
  const y0 = Math.floor(cy - ry)
  const y1 = Math.ceil(cy + ry)
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = (x - cx) / rx
      const dy = (y - cy) / ry
      if (dx * dx + dy * dy <= 1) {
        ctx.fillRect(x * scale, y * scale, scale, scale)
      }
    }
  }
}

/** Draw a pixel-quantized circle in grid units. */
export function pxCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  scale = PX,
): void {
  pxEllipse(ctx, cx, cy, r, r, color, scale)
}

/** Stamp an ASCII pixel sprite grid onto a canvas at grid offset (ox, oy). */
export function stampGrid(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  palette: Record<string, string>,
  scale = PX,
  ox = 0,
  oy = 0,
): void {
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y]
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x]
      if (ch === '.' || ch === ' ') continue
      const color = palette[ch]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect((ox + x) * scale, (oy + y) * scale, scale, scale)
    }
  }
}
