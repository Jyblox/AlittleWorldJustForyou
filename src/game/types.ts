import type { WorldAreaId } from '@/lib/storage'
import type { PortraitKind } from './ui-types'

export type MiniGameId =
  | 'memory-match'
  | 'hidden-hearts'
  | 'sliding-puzzle'
  | 'trivia'
  | 'flower-arrangement'

export type ObjectKind =
  | 'flower'
  | 'heart'
  | 'star'
  | 'memory'
  | 'photo'
  | 'letter'
  | 'gift'
  | 'npc'
  | 'gate'
  | 'note'
  | 'puzzle'
  | 'secret'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Point {
  x: number
  y: number
}

export interface AreaPalette {
  grass: number
  grassAlt: number
  grassDark: number
  path: number
  pathEdge: number
  water: number
  waterAlt: number
  bed: number
  hedge: number
  trunk: number
  canopy: number
  canopyAlt: number
  glow: number
}

export interface WorldObjectDef {
  id: string
  kind: ObjectKind
  x: number
  y: number
  title: string
  /** Shown in the dialogue after interaction. */
  message?: string
  lines?: string[]
  portrait?: PortraitKind
  /** Optional photo data URL or public path shown in the photo reveal modal. */
  imageUrl?: string
  /** Optional signature / author note for letters or personal items. */
  signature?: string
  /** Id written into the matching save array (flowers/letters/memories/hearts...). */
  grants?: string
  /** Objective this object advances by one. */
  quest?: string
  /** Only interactable once this quest is complete. */
  requires?: string
  /** Gates open into another area. */
  target?: WorldAreaId
  /** Puzzle objects launch one of the five playable mini-games. */
  game?: MiniGameId
  /** Text shown when its mini-game is won. */
  reward?: string
  /** True when user-placed through the Personalize World studio. */
  isPersonal?: boolean
  radius?: number
}

export interface QuestDef {
  id: string
  title: string
  description: string
  target: number
  reward: string
  unlocks?: WorldAreaId
  /** Final objective that opens the surprise room in the original site. */
  rewardsSurprise?: boolean
}

export type AmbientKind = 'petals' | 'leaves' | 'fireflies' | 'sparkles' | 'snow'

export type PropKind =
  | 'fountain'
  | 'bench'
  | 'heart-bench'
  | 'lamp'
  | 'lamp-double'
  | 'lamp-string'
  | 'lamp-candle'
  | 'statue'
  | 'house'
  | 'shrine'
  | 'sign'
  | 'bridge'
  | 'bridge-arch'
  | 'mushroom'
  | 'giant-mushroom'
  | 'glow-mushroom'
  | 'dock'
  | 'boat'
  | 'crystal'
  | 'log'
  | 'campfire'
  | 'cauldron'
  | 'telescope'
  | 'cushions'
  | 'hat-stand'
  | 'planter'
  | 'rock'
  | 'flamingo'
  | 'birdhouse'
  | 'pot'
  | 'balloon'
  | 'fence-h'
  | 'fence-v'
  | 'rose-arch'
  | 'waterfall'
  | 'pond-lotus'
  | 'stepping-pads'
  | 'pine'

export interface PropDef extends Point {
  kind: PropKind
  scale?: number
  /** Optional glow color override. */
  glowColor?: number
}

export type TreeVariant = 'cherry' | 'night' | 'lavender' | 'pine'

export interface TreeDef extends Point {
  scale?: number
  variant?: TreeVariant
}

export interface AreaConfig {
  id: WorldAreaId
  name: string
  subtitle: string
  width: number
  height: number
  spawn: Point
  palette: AreaPalette
  paths: Rect[]
  /** Optional stone stepping-tile trails rendered on the path layer. */
  steppingStones?: Point[]
  water: Rect[]
  /** Walkable wooden bridges / piers that carve out water collision. */
  walkableBridges?: Rect[]
  /** Solid cliff ledges / walls (e.g., around ponds or waterfalls). */
  cliffs?: Rect[]
  beds: Rect[]
  hedges: Rect[]
  trees: TreeDef[]
  props: PropDef[]
  objects: WorldObjectDef[]
  quests: QuestDef[]
  ambient: AmbientKind
}
