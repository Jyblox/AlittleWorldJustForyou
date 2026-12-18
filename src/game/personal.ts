import {
  getState,
  updateState,
  type PersonalItemKind,
  type PersonalWorldItem,
  type WorldAreaId,
} from '@/lib/storage'
import type { Point, WorldObjectDef } from './types'

export interface PlacementSpot {
  id: string
  label: string
  area: WorldAreaId
  x: number
  y: number
}

export const CURATED_SPOTS: Record<WorldAreaId, PlacementSpot[]> = {
  garden: [
    { id: 'plaza', label: 'Central Garden Plaza', area: 'garden', x: 1390, y: 1030 },
    { id: 'house', label: 'By the Purple Cottage', area: 'garden', x: 1050, y: 950 },
    { id: 'shrine', label: 'Secret Heart Shrine', area: 'garden', x: 750, y: 745 },
    { id: 'bridge', label: 'Wooden Lake Bridge', area: 'garden', x: 715, y: 1370 },
    { id: 'campfire', label: 'Campfire & Cushions', area: 'garden', x: 1520, y: 890 },
    { id: 'mushrooms', label: 'Mushroom Garden', area: 'garden', x: 1960, y: 630 },
    { id: 'waterfall', label: 'Waterfall Heart Bench', area: 'garden', x: 2040, y: 1035 },
    { id: 'sanctuary', label: 'Hidden Rose Sanctuary', area: 'garden', x: 1560, y: 1750 },
  ],
  forest: [
    { id: 'clearing', label: 'Forest Lantern Clearing', area: 'forest', x: 1240, y: 1000 },
    { id: 'pond', label: 'Mossy Forest Pond', area: 'forest', x: 1920, y: 420 },
  ],
  town: [
    { id: 'square', label: 'Lamplit Town Square', area: 'town', x: 1360, y: 1010 },
    { id: 'terrace', label: 'Flower Terrace', area: 'town', x: 760, y: 540 },
  ],
  lake: [
    { id: 'pier', label: 'Dreamy Lake Bridge', area: 'lake', x: 1300, y: 1000 },
    { id: 'shore', label: 'Starlit Shore', area: 'lake', x: 820, y: 1000 },
  ],
  secret: [
    { id: 'altar', label: 'Crystal Hideaway', area: 'secret', x: 1120, y: 860 },
    { id: 'garden', label: 'Lavender Alcove', area: 'secret', x: 700, y: 1000 },
  ],
}

export function personalObjectsForArea(areaId: WorldAreaId): WorldObjectDef[] {
  const items = getState().world.personalItems.filter((item) => item.area === areaId)
  return items.map((item) => ({
    id: `personal:${item.id}`,
    kind: item.kind,
    x: item.x,
    y: item.y,
    title: item.title,
    message: item.message,
    imageUrl: item.imageUrl,
    signature: item.subtitle,
    portrait: item.kind === 'photo' ? 'photo' : item.kind,
    isPersonal: true,
    radius: 64,
  }))
}

export function addPersonalItem(
  input: Omit<PersonalWorldItem, 'id' | 'createdAt'>,
): PersonalWorldItem {
  const item: PersonalWorldItem = {
    ...input,
    id: `${input.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: Date.now(),
  }
  updateState((state) => ({
    ...state,
    world: {
      ...state.world,
      personalItems: [...state.world.personalItems, item],
    },
  }))
  return item
}

export function removePersonalItem(id: string): void {
  updateState((state) => ({
    ...state,
    world: {
      ...state.world,
      personalItems: state.world.personalItems.filter((item) => item.id !== id),
    },
  }))
}

export function movePersonalItem(id: string, area: WorldAreaId, pos: Point): void {
  updateState((state) => ({
    ...state,
    world: {
      ...state.world,
      personalItems: state.world.personalItems.map((item) =>
        item.id === id ? { ...item, area, x: Math.round(pos.x), y: Math.round(pos.y) } : item,
      ),
    },
  }))
}

export function kindLabel(kind: PersonalItemKind): string {
  switch (kind) {
    case 'photo': return 'Uploaded Photograph'
    case 'letter': return 'Personal Letter'
    case 'note': return 'Hidden Message'
    case 'memory': return 'Memory Collectible'
    case 'flower': return 'Flower Message'
    case 'gift': return 'Special Gift'
  }
}

/** Resize an uploaded image in-browser so it fits comfortably in localStorage. */
export function compressImageFile(file: File, maxEdge = 540): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Could not decode the selected image.'))
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}
