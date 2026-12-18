import type Phaser from 'phaser'
import { ensureArchitectureTextures } from './textures/architecture'
import { ensureCharacterTextures } from './textures/characters'
import { ensureNatureTextures } from './textures/nature'
import { ensurePropAndItemTextures, ensureWorldTileset } from './textures/propsAndItems'
import type { AreaPalette } from './types'

/**
 * Every sprite and tile in the world is drawn at runtime on crisp pixel-art
 * canvas textures using nearest-neighbor filtering so scaling stays sharp.
 */
export function ensureTextures(scene: Phaser.Scene): void {
  ensureCharacterTextures(scene)
  ensurePropAndItemTextures(scene)
}

/** Area-specific scenery and tilemap tileset generated from the area's palette. */
export function ensureAreaTextures(
  scene: Phaser.Scene,
  areaId: string,
  palette: AreaPalette,
): string {
  ensureArchitectureTextures(scene, areaId, palette)
  ensureNatureTextures(scene, areaId, palette)
  return ensureWorldTileset(scene, areaId, palette)
}
