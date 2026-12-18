import type { WorldAreaId } from '@/lib/storage'
import type { AreaConfig } from '../types'
import { forestArea } from './forest'
import { gardenArea } from './garden'
import { lakeArea } from './lake'
import { secretArea } from './secret'
import { townArea } from './town'

/** Every physical area the player can walk through. */
const registry: Partial<Record<WorldAreaId, AreaConfig>> = {
  garden: gardenArea,
  forest: forestArea,
  town: townArea,
  lake: lakeArea,
  secret: secretArea,
}

export function getArea(id: WorldAreaId): AreaConfig | undefined {
  return registry[id]
}

export function registerArea(area: AreaConfig): void {
  registry[area.id] = area
}

export const playableAreas = Object.values(registry).filter(
  (area): area is AreaConfig => Boolean(area),
)
