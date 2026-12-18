import type { AreaConfig, Point, PropDef, Rect } from './types'

export function rectContains(rect: Rect, x: number, y: number, pad = 0): boolean {
  return (
    x >= rect.x - pad &&
    x <= rect.x + rect.w + pad &&
    y >= rect.y - pad &&
    y <= rect.y + rect.h + pad
  )
}

/**
 * Subtract walkable bridge rectangles from a water rectangle by splitting
 * along a 1-D grid so bridges carve cleanly through ponds and streams.
 */
export function subtractBridges(water: Rect, bridges: Rect[]): Rect[] {
  const overlapping = bridges.filter(
    (b) =>
      b.x < water.x + water.w &&
      b.x + b.w > water.x &&
      b.y < water.y + water.h &&
      b.y + b.h > water.y,
  )
  if (overlapping.length === 0) return [water]

  const xs = Array.from(
    new Set([
      water.x,
      water.x + water.w,
      ...overlapping.flatMap((b) => [
        Math.max(water.x, Math.min(water.x + water.w, b.x)),
        Math.max(water.x, Math.min(water.x + water.w, b.x + b.w)),
      ]),
    ]),
  ).sort((a, b) => a - b)

  const ys = Array.from(
    new Set([
      water.y,
      water.y + water.h,
      ...overlapping.flatMap((b) => [
        Math.max(water.y, Math.min(water.y + water.h, b.y)),
        Math.max(water.y, Math.min(water.y + water.h, b.y + b.h)),
      ]),
    ]),
  ).sort((a, b) => a - b)

  const pieces: Rect[] = []
  for (let iy = 0; iy < ys.length - 1; iy += 1) {
    for (let ix = 0; ix < xs.length - 1; ix += 1) {
      const rx = xs[ix]
      const ry = ys[iy]
      const rw = xs[ix + 1] - rx
      const rh = ys[iy + 1] - ry
      if (rw < 4 || rh < 4) continue
      const cx = rx + rw / 2
      const cy = ry + rh / 2
      const covered = overlapping.some((b) => rectContains(b, cx, cy))
      if (!covered) {
        pieces.push({ x: rx, y: ry, w: rw, h: rh })
      }
    }
  }
  return pieces
}

/** Return top-left collision rects for every solid prop (centered by `prop.x/y`). */
export function propColliders(prop: PropDef): Rect[] {
  const box = (cx: number, cy: number, w: number, h: number): Rect => ({
    x: cx - w / 2,
    y: cy - h / 2,
    w,
    h,
  })
  const s = prop.scale ?? 1
  switch (prop.kind) {
    case 'house':
      return [box(prop.x, prop.y - 30, 164 * s, 96 * s)]
    case 'shrine':
      return [box(prop.x, prop.y - 10, 110 * s, 56 * s)]
    case 'waterfall':
      return [box(prop.x, prop.y - 24, 152 * s, 112 * s)]
    case 'rose-arch':
      // Left and right wooden pillars remain solid; center arch is walkable!
      return [
        box(prop.x - 54, prop.y - 14, 24, 34),
        box(prop.x + 54, prop.y - 14, 24, 34),
      ]
    case 'fountain':
      return [box(prop.x, prop.y - 6, 108 * s, 54 * s)]
    case 'statue':
      return [box(prop.x, prop.y - 6, 46 * s, 26 * s)]
    case 'bench':
    case 'heart-bench':
      return [box(prop.x, prop.y - 6, 74 * s, 22 * s)]
    case 'lamp':
    case 'lamp-double':
    case 'lamp-string':
    case 'lamp-candle':
      return [box(prop.x, prop.y - 4, 16, 16)]
    case 'sign':
    case 'birdhouse':
    case 'hat-stand':
      return [box(prop.x, prop.y - 4, 20, 16)]
    case 'crystal':
      return [box(prop.x, prop.y - 6, 40 * s, 32 * s)]
    case 'log':
      return [box(prop.x, prop.y - 4, 88 * s, 24 * s)]
    case 'mushroom':
    case 'giant-mushroom':
      return [box(prop.x, prop.y - 6, prop.kind === 'giant-mushroom' ? 42 : 28, 20)]
    case 'campfire':
      return [box(prop.x, prop.y - 4, 46, 28)]
    case 'cauldron':
      return [box(prop.x, prop.y - 4, 42, 26)]
    case 'telescope':
      return [box(prop.x, prop.y - 4, 28, 20)]
    case 'cushions':
      return [box(prop.x, prop.y - 6, 68, 34)]
    case 'planter':
      return [box(prop.x, prop.y - 4, 80, 24)]
    case 'rock':
      return [box(prop.x, prop.y - 4, 56, 26)]
    case 'fence-h':
      return [box(prop.x, prop.y - 4, 84, 18)]
    case 'fence-v':
      return [box(prop.x, prop.y - 4, 18, 82)]
    case 'flamingo':
    case 'pot':
      return [box(prop.x, prop.y - 4, 22, 16)]
    default:
      return []
  }
}

/** Build every static collision rectangle for an area (used by Phaser and tests). */
export function buildAreaColliders(area: AreaConfig): Rect[] {
  const rects: Rect[] = []
  const bridges = area.walkableBridges ?? []

  area.hedges.forEach((hedge) => rects.push({ ...hedge }))
  ;(area.cliffs ?? []).forEach((cliff) => rects.push({ ...cliff }))

  area.trees.forEach((tree) => {
    const s = tree.scale ?? 1
    rects.push({
      x: tree.x - 16 * s,
      y: tree.y - 24 * s,
      w: 32 * s,
      h: 22 * s,
    })
  })

  area.water.forEach((pond) => {
    rects.push(...subtractBridges(pond, bridges))
  })

  area.props.forEach((prop) => {
    rects.push(...propColliders(prop))
  })

  return rects
}

export function isPointBlocked(
  area: AreaConfig,
  colliders: Rect[],
  point: Point,
  margin = 16,
): boolean {
  if (
    point.x < margin ||
    point.y < margin ||
    point.x > area.width - margin ||
    point.y > area.height - margin
  ) {
    return true
  }
  return colliders.some((rect) => rectContains(rect, point.x, point.y, 4))
}
