import Phaser from 'phaser'
import { playChime } from '@/lib/audio'
import {
  getState,
  updateState,
  type WorldAreaId,
  type WorldState,
} from '@/lib/storage'
import { getArea } from '../areas'
import {
  WITCH_ANCHOR,
  WITCH_SHEET_KEY,
  animKey,
  preloadWitchSprite,
  registerWitchAnimations,
  type CharacterDirection,
} from '../character/witchAnimations'
import {
  getDialogue,
  getHud,
  getPhotoReveal,
  setHud,
  showDialogue,
  showPhotoReveal,
  subscribeWorldSync,
} from '../bridge'
import { buildAreaColliders, rectContains } from '../collision'
import { consumeInteract, gameInput } from '../input'
import { getMiniGame, openMiniGame } from '../minigames/bridge'
import { personalObjectsForArea } from '../personal'
import { advanceObjective, collectHeart, reconcileQuests, resolveQuests } from '../quests'
import { ensureAreaTextures, ensureTextures } from '../textures'
import type {
  AreaConfig,
  ObjectKind,
  PropDef,
  WorldObjectDef,
} from '../types'

interface SceneData {
  areaId?: WorldAreaId
  fromTransition?: boolean
}

interface Interactable {
  def: WorldObjectDef
  sprite: Phaser.GameObjects.Image | null
  badge: Phaser.GameObjects.Image | null
  x: number
  y: number
  done: boolean
}

const TILE = 64
const WALK_SPEED = 225
const RUN_SPEED = 350
const MOVE_ACCELERATION = 1500
const MOVE_DRAG = 900
const STOP_DRAG = 1650
const IDLE_VELOCITY = 18

function propOriginY(kind: PropDef['kind']): number {
  if (kind === 'dock' || kind === 'bridge-arch' || kind === 'stepping-pads' || kind === 'pond-lotus') {
    return 0.5
  }
  if (kind === 'house') return 0.9
  if (kind === 'mushroom' || kind === 'giant-mushroom' || kind === 'glow-mushroom' || kind === 'log') {
    return 0.9
  }
  return 0.88
}

function propDepth(prop: PropDef): number {
  // Walkable flat bridges / stepping pads / lotus pads always render under the player.
  if (prop.kind === 'dock') return -300
  if (prop.kind === 'bridge-arch') return -290
  if (prop.kind === 'stepping-pads') return -450
  if (prop.kind === 'pond-lotus') return -480
  return prop.y
}

function questDialogue(
  id: string,
  reward: string,
): Parameters<typeof showDialogue>[0] {
  const lines: Record<string, string[]> = {
    'garden-hearts': [
      'All five glowing hearts are home again.',
      `${reward}. Follow the lantern trail east to see what waits beyond.`,
    ],
    'forest-memories': [
      'Mrrp. The memories remember you now.',
      `${reward}. The lanterns are waking up.`,
    ],
    'town-trivia': [
      'You remembered the little things. Of course you did.',
      `${reward}. The road is lit.`,
    ],
    'lake-hearts': [
      'Every lakeside heart made it home.',
      `${reward}. The reeds are parting for you.`,
    ],
    'secret-finale': [
      'You found every note I left for you.',
      `${reward}. It was always yours.`,
    ],
  }
  const portraits: Record<string, Parameters<typeof showDialogue>[0]['portrait']> = {
    'garden-hearts': 'witch',
    'forest-memories': 'cat',
    'town-trivia': 'friend',
    'lake-hearts': 'child',
    'secret-finale': 'self',
  }
  const speakers: Record<string, string> = {
    'garden-hearts': 'The Stargazer Witch',
    'forest-memories': 'The Forest Cat',
    'town-trivia': 'An Old Friend',
    'lake-hearts': 'A Child by the Water',
    'secret-finale': 'The Girl Who Waited',
  }
  return {
    speaker: speakers[id] ?? 'A Little World',
    portrait: portraits[id] ?? 'self',
    lines: lines[id] ?? [`${reward}. Something lovely has opened.`, 'Come and see.'],
  }
}

function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

/**
 * Multi-layered Phaser 3 WorldScene:
 * Ground Tilemap -> Path Layer -> Water Layer -> Buildings Layer ->
 * Trees & Decorations Layer -> Collision Layer -> Interactive Object Layer ->
 * Lighting & Ambient Particle Layer.
 */
export class WorldScene extends Phaser.Scene {
  private area: AreaConfig = getArea('garden')!
  private player!: Phaser.Physics.Arcade.Sprite
  private playerShadow!: Phaser.GameObjects.Ellipse
  private keys!: Record<string, Phaser.Input.Keyboard.Key>
  private obstacleGroup!: Phaser.Physics.Arcade.StaticGroup
  private interactables: Interactable[] = []
  private nearest: Interactable | null = null
  private saveElapsed = 0
  private hudSyncElapsed = 0
  private interactAnimMs = 0
  private lastSaved = { x: 0, y: 0 }
  private swapping = false
  private unsubscribeSync: (() => void) | null = null

  private pathLayer!: Phaser.GameObjects.Container
  private waterLayer!: Phaser.GameObjects.Container
  private glowLayer!: Phaser.GameObjects.Container

  constructor() {
    super('World')
  }

  init(data: SceneData): void {
    const requested = data.areaId ?? getState().world.area
    this.area = getArea(requested) ?? getArea('garden')!
    this.nearest = null
    this.interactables = []
    this.swapping = false
    this.saveElapsed = 0
    this.hudSyncElapsed = 0
    this.interactAnimMs = 0
  }

  preload(): void {
    preloadWitchSprite(this)
  }

  create(data: SceneData): void {
    const { width, height, palette } = this.area
    ensureTextures(this)
    const tilesetKey = ensureAreaTextures(this, this.area.id, palette)
    this.physics.world.setBounds(0, 0, width, height)

    this.pathLayer = this.add.container(0, 0).setDepth(-850)
    this.waterLayer = this.add.container(0, 0).setDepth(-700)
    this.glowLayer = this.add.container(0, 0).setDepth(3500)

    this.createGroundLayer(tilesetKey)
    this.createPathLayer()
    this.createWaterLayer()
    this.createCollisionLayer()
    this.createBuildingsAndDecorations()
    this.createInteractiveObjects()
    this.createPlayer()
    this.createAmbientLayer()
    this.setupAnimations()
    this.setupInput()
    this.setupCamera()

    this.unsubscribeSync?.()
    this.unsubscribeSync = subscribeWorldSync(() => {
      this.refreshPersonalObjects()
    })

    this.cameras.main.fadeIn(data.fromTransition ? 520 : 320, 12, 10, 32)
    setHud({ paused: false })
    this.publishHud()
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.savePosition()
      this.unsubscribeSync?.()
      this.unsubscribeSync = null
    })
  }

  // ── Layer 1: Ground Tilemap ───────────────────────────────

  private createGroundLayer(tilesetKey: string): void {
    const { width, height } = this.area
    const cols = Math.ceil(width / TILE)
    const rows = Math.ceil(height / TILE)
    const random = seeded(41 + this.area.id.length * 13)

    const grid: number[][] = []
    for (let ty = 0; ty < rows; ty += 1) {
      const row: number[] = []
      const cy = ty * TILE + TILE / 2
      for (let tx = 0; tx < cols; tx += 1) {
        const cx = tx * TILE + TILE / 2
        if (this.area.water.some((r) => rectContains(r, cx, cy))) {
          row.push(7)
        } else if (this.area.hedges.some((r) => rectContains(r, cx, cy))) {
          row.push(6)
        } else if (this.area.beds.some((r) => rectContains(r, cx, cy))) {
          row.push(5)
        } else if (this.area.paths.some((r) => rectContains(r, cx, cy))) {
          row.push(3)
        } else {
          const roll = random()
          row.push(roll > 0.82 ? 2 : roll > 0.48 ? 1 : 0)
        }
      }
      grid.push(row)
    }

    const map = this.make.tilemap({
      data: grid,
      tileWidth: TILE,
      tileHeight: TILE,
    })
    const tileset = map.addTilesetImage(tilesetKey, tilesetKey, TILE, TILE, 0, 0)
    if (tileset) {
      const layer = map.createLayer(0, tileset, 0, 0)
      layer?.setDepth(-1000)
    }
  }

  // ── Layer 2: Path Layer & Flower Beds ─────────────────────

  private createPathLayer(): void {
    const { palette } = this.area
    const graphics = this.add.graphics()
    const random = seeded(99)

    this.area.paths.forEach((path) => {
      graphics.fillStyle(palette.pathEdge, 0.85)
      graphics.fillRoundedRect(path.x - 4, path.y - 4, path.w + 8, path.h + 8, 16)
      graphics.fillStyle(palette.path, 0.92)
      graphics.fillRoundedRect(path.x, path.y, path.w, path.h, 12)
      for (let i = 0; i < (path.w * path.h) / 14000; i += 1) {
        graphics.fillStyle(0xa5b4fc, 0.25)
        graphics.fillRect(
          path.x + 12 + random() * (path.w - 24),
          path.y + 10 + random() * (path.h - 20),
          4,
          4,
        )
      }
    })

    // Stone stepping tiles
    ;(this.area.steppingStones ?? []).forEach((stone) => {
      graphics.fillStyle(0x4a4f85, 1)
      graphics.fillRoundedRect(stone.x - 18, stone.y - 12, 36, 26, 6)
      graphics.fillStyle(0x888ec9, 1)
      graphics.fillRoundedRect(stone.x - 16, stone.y - 12, 32, 22, 5)
    })

    this.area.beds.forEach((bed) => {
      graphics.fillStyle(palette.bed, 1)
      graphics.fillRoundedRect(bed.x, bed.y, bed.w, bed.h, 18)
      graphics.lineStyle(3, 0x3b787d, 0.85)
      graphics.strokeRoundedRect(bed.x, bed.y, bed.w, bed.h, 18)
      const petalColors = [0xf472b6, 0xfbcfe8, 0xfde68a, 0xc4b5fd, 0xf8fafc]
      for (let i = 0; i < bed.w / 22; i += 1) {
        const fx = Math.round(bed.x + 14 + random() * (bed.w - 28))
        const fy = Math.round(bed.y + 14 + random() * (bed.h - 28))
        graphics.fillStyle(petalColors[Math.floor(random() * petalColors.length)], 1)
        graphics.fillRect(fx - 3, fy - 3, 6, 6)
        graphics.fillStyle(0xfef08a, 1)
        graphics.fillRect(fx - 1, fy - 1, 2, 2)
      }
    })

    this.area.hedges.forEach((hedge) => {
      graphics.fillStyle(0x1f434f, 1)
      graphics.fillRoundedRect(hedge.x - 2, hedge.y + 4, hedge.w + 4, hedge.h, 14)
      graphics.fillStyle(palette.hedge, 1)
      graphics.fillRoundedRect(hedge.x, hedge.y, hedge.w, hedge.h, 12)
      for (let i = 0; i < (hedge.w + hedge.h) / 22; i += 1) {
        const bx = hedge.x + 8 + random() * Math.max(8, hedge.w - 16)
        const by = hedge.y + 8 + random() * Math.max(8, hedge.h - 16)
        graphics.fillStyle(i % 2 === 0 ? 0xf8fafc : 0xf9a8d4, 1)
        graphics.fillRect(bx, by, 4, 4)
      }
    })

    this.pathLayer.add(graphics)
  }

  // ── Layer 3: Water Layer (animated shimmer & cliff banks) ──

  private createWaterLayer(): void {
    const { palette } = this.area
    const graphics = this.add.graphics()
    const random = seeded(212)

    this.area.water.forEach((pond) => {
      // Grassy cliff border around pond
      graphics.fillStyle(0x283566, 1)
      graphics.fillRoundedRect(pond.x - 8, pond.y - 10, pond.w + 16, pond.h + 18, 26)
      graphics.fillStyle(0x3a6a78, 1)
      graphics.fillRoundedRect(pond.x - 4, pond.y - 6, pond.w + 8, pond.h + 8, 22)
      // Glowing violet-blue water body
      graphics.fillStyle(palette.water, 1)
      graphics.fillRoundedRect(pond.x, pond.y, pond.w, pond.h, 18)
      graphics.fillStyle(palette.waterAlt, 0.25)
      graphics.fillRoundedRect(pond.x + 12, pond.y + 10, pond.w - 24, pond.h - 24, 14)

      // Animated water sparkle glints (Android-friendly lightweight sprites)
      const sparkleCount = Math.min(8, Math.max(3, Math.floor((pond.w * pond.h) / 48000)))
      for (let i = 0; i < sparkleCount; i += 1) {
        const sx = pond.x + 28 + random() * Math.max(20, pond.w - 56)
        const sy = pond.y + 24 + random() * Math.max(20, pond.h - 48)
        const glint = this.add
          .image(sx, sy, 'o:sparkle')
          .setTint(i % 2 === 0 ? 0xf9a8d4 : 0xe0f2fe)
          .setScale(0.7)
          .setAlpha(0.35)
        this.waterLayer.add(glint)
        if (!this.isAnimationsOff()) {
          this.tweens.add({
            targets: glint,
            alpha: { from: 0.2, to: 0.9 },
            scale: { from: 0.6, to: 1.05 },
            duration: 1400 + i * 260,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          })
        }
      }
    })

    this.waterLayer.add(graphics)
    this.waterLayer.sendToBack(graphics)
  }

  // ── Layer 6: Collision Layer ──────────────────────────────

  private createCollisionLayer(): void {
    this.obstacleGroup = this.physics.add.staticGroup()
    const colliders = buildAreaColliders(this.area)
    colliders.forEach((rect) => {
      const zone = this.add.rectangle(
        rect.x + rect.w / 2,
        rect.y + rect.h / 2,
        rect.w,
        rect.h,
        0x000000,
        0,
      )
      this.obstacleGroup.add(zone)
    })
  }

  // ── Layer 4 & 5: Buildings, Trees & Decorations ───────────

  private propTexture(kind: PropDef['kind']): string {
    if (
      kind === 'house' ||
      kind === 'mushroom' ||
      kind === 'dock' ||
      kind === 'boat' ||
      kind === 'crystal' ||
      kind === 'log'
    ) {
      return `o:${kind}:${this.area.id}`
    }
    if (kind === 'campfire') return 'o:campfire-0'
    if (kind === 'cauldron') return 'o:cauldron-0'
    if (kind === 'waterfall') return 'o:waterfall-0'
    return `o:${kind}`
  }

  private addLightHalo(x: number, y: number, color: number, scale = 1.6): void {
    const halo = this.add
      .image(x, y, 'o:glow-halo')
      .setTint(color)
      .setScale(scale)
      .setAlpha(0.32)
      .setBlendMode(Phaser.BlendModes.ADD)
    this.glowLayer.add(halo)

    if (!this.isAnimationsOff()) {
      this.tweens.add({
        targets: halo,
        alpha: { from: 0.22, to: 0.44 },
        scale: { from: scale * 0.94, to: scale * 1.06 },
        duration: 1800 + Math.random() * 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }
  }

  private createBuildingsAndDecorations(): void {
    const reduceMotion = this.isAnimationsOff()

    // Trees
    this.area.trees.forEach((tree) => {
      const key = tree.variant ? `tree:${tree.variant}` : `tree:${this.area.id}`
      const tex = this.textures.exists(key) ? key : `tree:${this.area.id}`
      const sprite = this.add
        .image(tree.x, tree.y, tex)
        .setOrigin(0.5, 0.94)
        .setScale(tree.scale ?? 1)
        .setDepth(tree.y)
      if (!reduceMotion) {
        this.tweens.add({
          targets: sprite,
          angle: { from: -0.9, to: 0.9 },
          duration: 2800 + Math.random() * 1400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      }
    })

    // Buildings & Props
    this.area.props.forEach((prop) => {
      const key = this.propTexture(prop.kind)
      if (!this.textures.exists(key)) return

      const sprite = this.add
        .image(prop.x, prop.y, key)
        .setOrigin(0.5, propOriginY(prop.kind))
        .setScale(prop.scale ?? 1)
        .setDepth(propDepth(prop))

      // Lighting halos & animated props
      if (prop.kind === 'lamp-double' || prop.kind === 'lamp') {
        this.addLightHalo(prop.x, prop.y - 76, prop.glowColor ?? 0xa5f3fc, 1.55)
      } else if (prop.kind === 'lamp-string') {
        this.addLightHalo(prop.x, prop.y - 68, prop.glowColor ?? 0xf9a8d4, 1.45)
      } else if (prop.kind === 'lamp-candle') {
        this.addLightHalo(prop.x, prop.y - 64, prop.glowColor ?? 0xf472b6, 1.4)
      } else if (prop.kind === 'shrine') {
        this.addLightHalo(prop.x, prop.y - 72, 0xe879f9, 1.9)
      } else if (prop.kind === 'house') {
        this.addLightHalo(prop.x + 28, prop.y - 120, 0xf472b6, 1.7)
        this.addLightHalo(prop.x + 36, prop.y - 52, 0xc084fc, 1.2)
      } else if (prop.kind === 'dock') {
        this.addLightHalo(prop.x - 48, prop.y - 24, 0xfbbf24, 1.35)
      } else if (prop.kind === 'glow-mushroom') {
        this.addLightHalo(prop.x, prop.y - 14, prop.glowColor ?? 0x22d3ee, 0.9)
      } else if (prop.kind === 'campfire') {
        this.addLightHalo(prop.x, prop.y - 18, 0xf97316, 1.5)
        if (!reduceMotion && this.anims.exists('anim:campfire')) {
          // Swap frames cleanly using a dedicated Sprite
          sprite.destroy()
          const fire = this.add
            .sprite(prop.x, prop.y, 'o:campfire-0')
            .setOrigin(0.5, propOriginY(prop.kind))
            .setDepth(propDepth(prop))
          fire.play('anim:campfire')
        }
      } else if (prop.kind === 'cauldron') {
        this.addLightHalo(prop.x, prop.y - 18, 0xc084fc, 1.0)
      } else if (prop.kind === 'waterfall') {
        this.addLightHalo(prop.x, prop.y + 12, 0x93c5fd, 1.7)
      } else if (prop.kind === 'boat' && !reduceMotion) {
        this.tweens.add({
          targets: sprite,
          angle: { from: -1.6, to: 1.6 },
          y: prop.y + 3,
          duration: 2400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      } else if (prop.kind === 'balloon' && !reduceMotion) {
        this.tweens.add({
          targets: sprite,
          y: prop.y - 7,
          duration: 1900,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      } else if ((prop.kind === 'pond-lotus' || prop.kind === 'crystal') && !reduceMotion) {
        this.tweens.add({
          targets: sprite,
          y: prop.y - 2,
          alpha: { from: 0.88, to: 1 },
          duration: 1700 + Math.random() * 600,
          yoyo: true,
          repeat: -1,
        })
      }

      // Frame-swap timers for animated cauldron / campfire / waterfall
      if (!reduceMotion && prop.kind === 'cauldron') {
        this.time.addEvent({
          delay: 420,
          loop: true,
          callback: () => {
            if (!sprite.scene) return
            sprite.setTexture(
              sprite.texture.key === 'o:cauldron-0' ? 'o:cauldron-1' : 'o:cauldron-0',
            )
          },
        })
      }
      if (!reduceMotion && prop.kind === 'waterfall') {
        this.time.addEvent({
          delay: 260,
          loop: true,
          callback: () => {
            if (!sprite.scene) return
            sprite.setTexture(
              sprite.texture.key === 'o:waterfall-0' ? 'o:waterfall-1' : 'o:waterfall-0',
            )
          },
        })
      }
      if (!reduceMotion && prop.kind === 'campfire') {
        this.time.addEvent({
          delay: 220,
          loop: true,
          callback: () => {
            if (!sprite.scene) return
            sprite.setTexture(
              sprite.texture.key === 'o:campfire-0' ? 'o:campfire-1' : 'o:campfire-0',
            )
          },
        })
      }
    })
  }

  // ── Layer 7: Interactive Object Layer ─────────────────────

  private textureFor(item: WorldObjectDef): string {
    switch (item.kind) {
      case 'heart': return 'o:heart'
      case 'star': return 'o:star'
      case 'photo': return 'o:photo'
      case 'memory': return 'o:photo'
      case 'letter': return 'o:letter'
      case 'gift': return 'o:gift'
      case 'npc': return `npc:${item.portrait ?? 'gardener'}`
      case 'gate': return 'o:gate'
      case 'note': return 'o:note'
      case 'puzzle': return 'o:puzzle'
      case 'secret': return 'o:secret'
      case 'flower': {
        const index = Number(item.id.replace(/\D/g, '')) % 6
        return `o:flower-${Number.isFinite(index) ? index : 0}`
      }
    }
  }

  private alreadyCollected(item: WorldObjectDef): boolean {
    if (item.isPersonal) return false
    const state = getState()
    switch (item.kind) {
      case 'heart': return state.world.hearts.includes(item.id)
      case 'star': return state.world.stars.includes(item.id)
      case 'secret': return state.world.secrets.includes(item.id)
      case 'flower': return state.progress.flowers.includes(item.grants ?? '')
      case 'letter': return state.progress.letters.includes(item.grants ?? '')
      case 'memory': return state.progress.memories.includes(item.grants ?? '')
      case 'gift': return state.world.gifts.includes(item.id)
      default: return false
    }
  }

  private spawnInteractable(def: WorldObjectDef): void {
    const done = this.alreadyCollected(def)
    const texture = this.textureFor(def)
    if (!this.textures.exists(texture)) return

    const sprite = this.add
      .image(def.x, def.y, texture)
      .setOrigin(0.5, 0.9)
      .setDepth(def.y)
      .setAlpha(done ? 0.28 : 1)
      .setScale(def.kind === 'gate' ? 1.05 : 1)

    let badge: Phaser.GameObjects.Image | null = null
    if (def.isPersonal) {
      badge = this.add
        .image(def.x + 14, def.y - 44, 'o:sparkle')
        .setDepth(def.y + 1)
        .setTint(0xf9a8d4)
        .setScale(0.75)
    }

    const reduceMotion = this.isAnimationsOff()
    if (!reduceMotion && !done && def.kind !== 'npc' && def.kind !== 'gate') {
      if (def.kind === 'flower') {
        this.tweens.add({
          targets: sprite,
          angle: { from: -4, to: 4 },
          duration: 1600 + Math.random() * 600,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      } else {
        this.tweens.add({
          targets: sprite,
          y: def.y - 6,
          duration: 1300 + Math.random() * 600,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      }
    }

    if (!reduceMotion && def.kind === 'npc') {
      this.tweens.add({
        targets: sprite,
        y: def.y - 2,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }

    this.interactables.push({
      def,
      sprite,
      badge,
      x: def.x,
      y: def.y,
      done,
    })
  }

  private createInteractiveObjects(): void {
    const allObjects = [
      ...this.area.objects,
      ...personalObjectsForArea(this.area.id),
    ]
    allObjects.forEach((def) => this.spawnInteractable(def))
  }

  private refreshPersonalObjects(): void {
    this.interactables = this.interactables.filter((item) => {
      if (!item.def.isPersonal) return true
      item.sprite?.destroy()
      item.badge?.destroy()
      return false
    })
    personalObjectsForArea(this.area.id).forEach((def) => this.spawnInteractable(def))
    this.nearest = null
    this.updateNearest()
  }

  // ── Player & Camera ───────────────────────────────────────

  private createPlayer(): void {
    const state = getState()
    const saved = state.world.area === this.area.id ? state.world.position : null
    const spawn =
      saved && this.isSafe(saved.x, saved.y)
        ? saved
        : this.area.spawn

    this.playerShadow = this.add
      .ellipse(spawn.x, spawn.y - 1, 28, 10, 0x0e0c24, 0.38)
      .setDepth(spawn.y - 1)

    this.player = this.physics.add.sprite(spawn.x, spawn.y, WITCH_SHEET_KEY, 0)
    this.player.setOrigin(WITCH_ANCHOR.x, WITCH_ANCHOR.y)
    this.player.setCollideWorldBounds(true)
    this.player.setDepth(spawn.y)
    this.player.setData('direction', 'down' satisfies CharacterDirection)
    const body = this.player.body as Phaser.Physics.Arcade.Body
    body.setSize(22, 16)
    body.setOffset(21, 54)
    body.setDrag(MOVE_DRAG, MOVE_DRAG)
    body.setMaxVelocity(RUN_SPEED, RUN_SPEED)
    this.physics.add.collider(this.player, this.obstacleGroup)
    this.lastSaved = { x: spawn.x, y: spawn.y }
    setHud({ playerX: Math.round(spawn.x), playerY: Math.round(spawn.y) })
  }

  private isSafe(x: number, y: number): boolean {
    if (x < 30 || y < 30 || x > this.area.width - 30 || y > this.area.height - 30) {
      return false
    }
    return !this.obstacleGroup.getChildren().some((child) => {
      const body = (child as Phaser.GameObjects.GameObject & {
        body: Phaser.Physics.Arcade.StaticBody
      }).body
      if (!body) return false
      return rectContains({ x: body.x, y: body.y, w: body.width, h: body.height }, x, y)
    })
  }

  private createAmbientLayer(): void {
    if (this.isAnimationsOff()) return

    // Butterflies (pixel-art animated wings)
    const butterflyCount = this.area.ambient === 'petals' ? 5 : 3
    for (let i = 0; i < butterflyCount; i += 1) {
      const bx = this.area.spawn.x - 420 + i * 210
      const by = this.area.spawn.y - 260 + (i % 3) * 190
      const bf = this.add
        .image(bx, by, 'o:butterfly-0')
        .setDepth(4100)
        .setTint(i % 2 === 0 ? 0xf9a8d4 : 0xc4b5fd)
      this.tweens.add({
        targets: bf,
        x: bx + (i % 2 === 0 ? 110 : -110),
        y: by - 65,
        duration: 4200 + i * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
      this.time.addEvent({
        delay: 190,
        loop: true,
        callback: () => {
          if (!bf.scene) return
          bf.setTexture(bf.texture.key === 'o:butterfly-0' ? 'o:butterfly-1' : 'o:butterfly-0')
        },
      })
    }

    // Falling Cherry Blossom Petals
    if (this.area.ambient === 'petals') {
      for (let i = 0; i < 10; i += 1) {
        const px0 = this.area.spawn.x - 560 + i * 130
        const py0 = this.area.spawn.y - 420 + (i % 4) * 180
        const petal = this.add
          .image(px0, py0, 'o:petal')
          .setDepth(4050)
          .setAlpha(0.85)
        this.tweens.add({
          targets: petal,
          x: px0 + 75,
          y: py0 + 210,
          alpha: { from: 0.9, to: 0.1 },
          angle: { from: -25, to: 35 },
          duration: 4800 + i * 350,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      }
    }

    // Floating Magical Fireflies / Sparkles (capped for Android performance)
    const moteCount = 10
    for (let i = 0; i < moteCount; i += 1) {
      const mx = this.area.spawn.x - 620 + i * 145
      const my = this.area.spawn.y - 380 + (i % 4) * 210
      const mote = this.add
        .image(mx, my, 'o:sparkle')
        .setDepth(4000)
        .setScale(0.55)
        .setTint(i % 3 === 0 ? 0xf9a8d4 : i % 3 === 1 ? 0xa5f3fc : 0xfef08a)
        .setAlpha(0.5)
      this.tweens.add({
        targets: mote,
        x: mx + 90,
        y: my - 70,
        alpha: { from: 0.2, to: 0.95 },
        duration: 3200 + i * 310,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }
  }

  private isAnimationsOff(): boolean {
    return getState().settings.animation === 'off'
  }

  private setupAnimations(): void {
    registerWitchAnimations(this)
    this.player.anims.play(animKey('idle', 'down'), true)
  }

  private setupInput(): void {
    const keyboard = this.input.keyboard
    if (!keyboard) return
    keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.SPACE,
    ])
    this.keys = {
      up: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      arrowUp: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      arrowDown: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      arrowLeft: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      arrowRight: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      shift: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      interact: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      escape: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
    }
  }

  private setupCamera(): void {
    const camera = this.cameras.main
    camera.setBounds(0, 0, this.area.width, this.area.height)
    camera.startFollow(this.player, true, 0.14, 0.14)
    camera.setDeadzone(48, 36)
    // Integer-friendly pixel zoom so pixel-art stays sharp without blurry scaling.
    const zoom = this.scale.width < 640 ? 1 : 1
    camera.setZoom(zoom)
    camera.setRoundPixels(true)
  }

  // ── Game Loop ─────────────────────────────────────────────

  update(_time: number, delta: number): void {
    if (
      !getMiniGame() &&
      !getPhotoReveal() &&
      this.keys?.escape &&
      Phaser.Input.Keyboard.JustDown(this.keys.escape)
    ) {
      const nextPaused = !getHud().paused
      setHud({
        paused: nextPaused,
        playerX: Math.round(this.player.x),
        playerY: Math.round(this.player.y),
      })
    }

    if (this.interactAnimMs > 0) {
      this.interactAnimMs = Math.max(0, this.interactAnimMs - delta)
    }

    const currentDir = (this.player.getData('direction') as CharacterDirection) ?? 'down'

    const blocked =
      getHud().paused ||
      getDialogue() !== null ||
      getPhotoReveal() !== null ||
      getMiniGame() !== null ||
      this.swapping
    if (blocked) {
      consumeInteract()
      this.player.setVelocity(0, 0)
      const blockedBody = this.player.body as Phaser.Physics.Arcade.Body
      blockedBody.setAcceleration(0, 0)
      this.playerShadow.setPosition(this.player.x, this.player.y - 1).setDepth(this.player.y - 1)
      if (this.interactAnimMs <= 0) {
        this.player.anims.play(animKey('idle', currentDir), true)
      }
      return
    }

    this.saveElapsed += delta
    this.hudSyncElapsed += delta

    let dx = gameInput.x
    let dy = gameInput.y
    const usingJoystick = Math.abs(dx) >= 0.12 || Math.abs(dy) >= 0.12
    const joystickMag = Math.hypot(dx, dy)

    if (!usingJoystick) {
      dx = Number(this.keys?.right?.isDown || this.keys?.arrowRight?.isDown) -
        Number(this.keys?.left?.isDown || this.keys?.arrowLeft?.isDown)
      dy = Number(this.keys?.down?.isDown || this.keys?.arrowDown?.isDown) -
        Number(this.keys?.up?.isDown || this.keys?.arrowUp?.isDown)
    }

    const length = Math.hypot(dx, dy)
    if (length > 1) {
      dx /= length
      dy /= length
    }

    const isRunning =
      length > 0.12 &&
      (Boolean(this.keys?.shift?.isDown) || (usingJoystick && joystickMag > 0.85))
    const speed = isRunning ? RUN_SPEED : WALK_SPEED

    const body = this.player.body as Phaser.Physics.Arcade.Body
    body.setMaxVelocity(speed, speed)
    if (length > 0.12) {
      body.setAcceleration(dx * MOVE_ACCELERATION, dy * MOVE_ACCELERATION)
      body.setDrag(MOVE_DRAG, MOVE_DRAG)
      const direction: CharacterDirection =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0 ? 'right' : 'left'
          : dy > 0 ? 'down' : 'up'
      this.player.setData('direction', direction)
      if (this.interactAnimMs <= 0) {
        this.player.anims.play(animKey(isRunning ? 'run' : 'walk', direction), true)
      }
    } else {
      body.setAcceleration(0, 0)
      body.setDrag(STOP_DRAG, STOP_DRAG)
      if (this.interactAnimMs <= 0) {
        const stillMoving = body.velocity.length() > IDLE_VELOCITY
        this.player.anims.play(animKey(stillMoving ? 'walk' : 'idle', currentDir), true)
      }
    }

    this.player.setDepth(this.player.y)
    this.playerShadow.setPosition(this.player.x, this.player.y - 1).setDepth(this.player.y - 1)

    this.updateNearest()
    if (
      consumeInteract() ||
      (this.keys?.interact && Phaser.Input.Keyboard.JustDown(this.keys.interact))
    ) {
      if (this.nearest) this.interact(this.nearest)
    }

    if (this.hudSyncElapsed > 450 && length > 0.12) {
      this.hudSyncElapsed = 0
      setHud({
        playerX: Math.round(this.player.x),
        playerY: Math.round(this.player.y),
      })
    }

    if (this.saveElapsed > 2500) {
      this.saveElapsed = 0
      if (Math.hypot(this.player.x - this.lastSaved.x, this.player.y - this.lastSaved.y) > 18) {
        this.savePosition()
      }
    }
  }

  private updateNearest(): void {
    const found: { item: Interactable | null } = { item: null }
    let best = Infinity
    this.interactables.forEach((item) => {
      if (item.done) return
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        item.x,
        item.y,
      )
      const radius = item.def.radius ?? 62
      if (distance < radius && distance < best) {
        best = distance
        found.item = item
      }
    })

    if (found.item !== this.nearest) {
      this.nearest = found.item
      setHud({ prompt: found.item ? found.item.def.title : null })
    }
  }

  private publishHud(): void {
    const state = getState()
    const questDef = this.area.quests[0]
    const questDone = questDef ? (state.world.quests[questDef.id] ?? 0) : 0
    setHud({
      areaName: this.area.name,
      areaSubtitle: this.area.subtitle,
      hearts: this.area.objects.filter(
        (item) => item.kind === 'heart' && state.world.hearts.includes(item.id),
      ).length,
      heartsTotal: this.area.objects.filter((item) => item.kind === 'heart').length,
      flowers: this.area.objects.filter(
        (item) => item.kind === 'flower' && state.progress.flowers.includes(item.grants ?? ''),
      ).length,
      flowersTotal: this.area.objects.filter((item) => item.kind === 'flower').length,
      stars: this.area.objects.filter(
        (item) => item.kind === 'star' && state.world.stars.includes(item.id),
      ).length,
      quest: questDef
        ? {
            id: questDef.id,
            title: questDef.title,
            done: Math.min(questDone, questDef.target),
            target: questDef.target,
            complete: state.world.completedQuests.includes(questDef.id),
          }
        : null,
      prompt: null,
    })
  }

  // ── Interactions ──────────────────────────────────────────

  private withQuest(world: WorldState, def: WorldObjectDef): WorldState {
    return def.quest ? advanceObjective(world, def.quest) : world
  }

  private handlePuzzleWin(def: WorldObjectDef): void {
    updateState((state) => ({
      ...state,
      progress: {
        ...state.progress,
        games: Array.from(
          new Set([...state.progress.games, def.game ?? '']),
        ).filter(Boolean),
      },
      world: this.withQuest(state.world, def),
    }))
    playChime('complete')
    setHud({
      toast: def.reward ?? def.title,
      reward: {
        title: 'Beautifully played',
        message: def.reward ?? 'A little surprise, just for you.',
      },
    })
    this.checkQuests()
    this.time.delayedCall(400, () => this.publishHud())
  }

  private interact(item: Interactable): void {
    if (item.done) return
    const currentDir = (this.player.getData('direction') as CharacterDirection) ?? 'down'
    this.interactAnimMs = 360
    this.player.anims.play(animKey('interact', currentDir), true)
    const def = item.def
    const kind: ObjectKind = def.kind

    if (kind === 'gate') {
      this.openGate(def)
      return
    }

    if (kind === 'npc') {
      showDialogue({
        speaker: def.title,
        portrait: def.portrait,
        lines: def.lines ?? [def.message ?? 'Hello, my dear.'],
      })
      playChime('soft')
      return
    }

    if (kind === 'puzzle' && def.game) {
      const game = def.game
      showDialogue({
        speaker: def.title,
        portrait: 'self',
        lines: [def.message ?? 'There is a little game hiding here. Shall we play?'],
        onDone: () =>
          openMiniGame({
            game,
            title: def.title,
            quest: def.quest ?? null,
            reward: def.reward ?? 'A little surprise, just for you.',
            flavor: def.message ?? '',
            onWin: () => this.handlePuzzleWin(def),
          }),
      })
      playChime('soft')
      return
    }

    // User-placed personal items stay in the world so they can always be revisited.
    if (def.isPersonal) {
      playChime('unlock')
      if (def.kind === 'photo' || def.kind === 'memory' || def.imageUrl) {
        showPhotoReveal({
          title: def.title,
          caption: def.message ?? '',
          imageUrl: def.imageUrl,
          subtitle: def.signature,
          kind: def.kind === 'photo' ? 'photo' : 'memory',
        })
      } else {
        showPhotoReveal({
          title: def.title,
          caption: def.message ?? '',
          subtitle: def.signature,
          kind:
            def.kind === 'letter' ||
            def.kind === 'note' ||
            def.kind === 'flower' ||
            def.kind === 'gift'
              ? def.kind
              : 'note',
        })
      }
      return
    }

    // Repeatable environmental notes (e.g. Purple Cottage Door)
    if (kind === 'note') {
      playChime('soft')
      showDialogue({
        speaker: def.title,
        portrait: def.portrait ?? 'note',
        lines: def.lines ?? [def.message ?? 'A little note tucked here for you.'],
      })
      return
    }

    // One-time collectibles
    item.done = true
    if (item.sprite) {
      this.tweens.killTweensOf(item.sprite)
      this.tweens.add({
        targets: item.sprite,
        alpha: 0,
        scale: 1.6,
        y: item.sprite.y - 24,
        duration: 360,
        ease: 'Cubic.easeOut',
        onComplete: () => item.sprite?.destroy(),
      })
    }
    setHud({ prompt: null })
    this.nearest = null

    switch (kind) {
      case 'heart':
        updateState((state) => ({
          ...state,
          world: collectHeart(state.world, def.id, def.quest ?? 'garden-hearts'),
        }))
        playChime('unlock')
        setHud({ toast: def.message ?? 'A hidden heart!' })
        this.checkQuests()
        break
      case 'flower':
        updateState((state) => ({
          ...state,
          world: this.withQuest(state.world, def),
          progress: {
            ...state.progress,
            flowers: Array.from(new Set([...state.progress.flowers, def.grants ?? ''])),
          },
        }))
        playChime('unlock')
        showDialogue({ speaker: def.title, portrait: 'flower', lines: [def.message ?? 'A flower for you.'] })
        break
      case 'letter':
        updateState((state) => ({
          ...state,
          world: this.withQuest(state.world, def),
          progress: {
            ...state.progress,
            letters: Array.from(new Set([...state.progress.letters, def.grants ?? ''])),
          },
        }))
        playChime('unlock')
        showDialogue({ speaker: def.title, portrait: 'letter', lines: [def.message ?? 'A letter for you.'] })
        break
      case 'memory':
      case 'photo':
        updateState((state) => ({
          ...state,
          world: this.withQuest(state.world, def),
          progress: {
            ...state.progress,
            memories: Array.from(new Set([...state.progress.memories, def.grants ?? ''])).filter(Boolean),
          },
        }))
        playChime('unlock')
        if (def.imageUrl) {
          showPhotoReveal({
            title: def.title,
            caption: def.message ?? 'A memory returned.',
            imageUrl: def.imageUrl,
            kind: 'memory',
          })
        } else {
          showDialogue({ speaker: def.title, portrait: 'memory', lines: [def.message ?? 'A memory returned.'] })
        }
        break
      case 'star':
        updateState((state) => ({
          ...state,
          world: this.withQuest(
            { ...state.world, stars: [...state.world.stars, def.id] },
            def,
          ),
        }))
        playChime('complete')
        showDialogue({ speaker: def.title, portrait: 'self', lines: [def.message ?? 'A secret star!'] })
        break
      case 'gift':
        updateState((state) => ({
          ...state,
          world: this.withQuest(
            { ...state.world, gifts: [...state.world.gifts, def.id] },
            def,
          ),
        }))
        playChime('unlock')
        showDialogue({ speaker: def.title, portrait: 'gift', lines: [def.message ?? 'A little gift.'] })
        break
      case 'secret':
        updateState((state) => ({
          ...state,
          world: this.withQuest(
            { ...state.world, secrets: [...state.world.secrets, def.id] },
            def,
          ),
        }))
        playChime('complete')
        showDialogue({ speaker: def.title, portrait: 'self', lines: [def.message ?? 'A secret, found at last.'] })
        break
      default:
        showDialogue({ speaker: def.title, lines: [def.message ?? 'You found something lovely.'] })
    }

    this.time.delayedCall(420, () => this.publishHud())
  }

  private checkQuests(): void {
    const before = getState().world
    const repaired = reconcileQuests(before, this.area.quests, this.area.objects)
    const { world, completed } = resolveQuests(repaired, this.area.quests)
    if (completed.length === 0) {
      if (world !== before) updateState((state) => ({ ...state, world }))
      return
    }

    updateState((state) => ({ ...state, world }))
    completed.forEach((quest) => {
      playChime('complete')
      setHud({ reward: { title: 'Quest complete!', message: quest.reward } })
      showDialogue(questDialogue(quest.id, quest.reward))
    })
  }

  private openGate(def: WorldObjectDef): void {
    const current = getState()
    const repairedWorld = reconcileQuests(current.world, this.area.quests, this.area.objects)
    const resolvedWorld = resolveQuests(repairedWorld, this.area.quests).world
    if (resolvedWorld !== current.world) {
      updateState((state) => ({ ...state, world: resolvedWorld }))
    }
    const state = getState()
    if (def.requires && !state.world.completedQuests.includes(def.requires)) {
      showDialogue({
        speaker: def.title,
        portrait: 'self',
        lines: def.lines ?? ['Not yet, love. The garden hearts must all be found first.'],
      })
      playChime('soft')
      return
    }

    const target = def.target
    if (!target || !getArea(target)) {
      showDialogue({
        speaker: def.title,
        portrait: 'self',
        lines: ['Beyond this gate, another part of our world is still taking shape.'],
      })
      return
    }

    if (!state.world.unlockedAreas.includes(target)) {
      updateState((current) => ({
        ...current,
        world: {
          ...current.world,
          unlockedAreas: [...current.world.unlockedAreas, target],
        },
      }))
    }
    this.transitionTo(target)
  }

  private transitionTo(areaId: WorldAreaId): void {
    if (this.swapping) return
    this.swapping = true
    this.savePosition()
    setHud({ prompt: null, paused: false, toast: null, reward: null })
    this.cameras.main.fadeOut(520, 12, 10, 32)
    this.cameras.main.once('camerafadeoutcomplete', () => {
      updateState((state) => ({
        ...state,
        world: { ...state.world, area: areaId, position: null },
      }))
      this.scene.restart({ areaId, fromTransition: true })
    })
  }

  private savePosition(): void {
    const x = Math.round(this.player.x)
    const y = Math.round(this.player.y)
    this.lastSaved = { x, y }
    updateState((state) => ({
      ...state,
      world: { ...state.world, area: this.area.id, position: { x, y } },
    }))
  }
}
