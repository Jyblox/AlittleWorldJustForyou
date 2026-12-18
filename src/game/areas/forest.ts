import type { AreaConfig, Point, WorldObjectDef } from '../types'

const heartSpots: Point[] = [
  { x: 330, y: 420 },
  { x: 860, y: 1380 },
  { x: 1720, y: 360 },
  { x: 2180, y: 1560 },
]

const memorySpots: Point[] = [
  { x: 520, y: 620 },
  { x: 1320, y: 350 },
  { x: 1900, y: 1240 },
  { x: 1420, y: 1720 },
]

const memoryIds = ['kitchen-dance', 'garden-first-bloom', 'little-trip', 'quiet-morning']
const memoryNotes = [
  'A memory returns: we danced in the kitchen while the kettle sang.',
  'A memory returns: the first bloom we grew together, against all odds.',
  'A memory returns: that tiny trip where every detour was the best part.',
  'A memory returns: a quiet morning with nowhere else to be.',
]

function objectList(): WorldObjectDef[] {
  const objects: WorldObjectDef[] = [
    ...heartSpots.map((spot, index) => ({
      id: `forest-heart-${index + 1}`,
      kind: 'heart' as const,
      x: spot.x,
      y: spot.y,
      title: 'A forest heart',
      message: [
        'A heart caught in the moss, warm as ever.',
        'This one was listening to the trees.',
        'Hidden under fern shadows, waiting to be found.',
        'The last forest heart, resting among the roots.',
      ][index],
      quest: 'forest-hearts',
      radius: 54,
    })),
    ...memorySpots.map((spot, index) => ({
      id: `forest-memory-${index + 1}`,
      kind: 'memory' as const,
      x: spot.x,
      y: spot.y,
      title: 'A memory in the leaves',
      message: memoryNotes[index],
      grants: memoryIds[index],
      imageUrl: `/memories/${memoryIds[index]}.svg`,
      quest: 'forest-memories',
      radius: 60,
    })),
    {
      id: 'forest-letter',
      kind: 'letter',
      x: 2280, y: 620,
      title: 'A letter under a stone',
      message: 'A letter for encouragement, tucked safely beneath the forest moss.',
      grants: 'encouragement',
      radius: 60,
    },
    {
      id: 'forest-star',
      kind: 'star',
      x: 2480, y: 180,
      title: 'A forest star',
      message: 'A star fell between the tallest trees and decided to stay.',
      radius: 54,
    },
    {
      id: 'forest-cat',
      kind: 'npc',
      x: 1240, y: 1000,
      title: 'The Forest Cat',
      portrait: 'cat',
      lines: [
        'Mrrp. You smell like the garden.',
        'The memories here are shy. Follow the fireflies and they will show themselves.',
        'Four of them, then the path to the town will wake up. Purr.',
      ],
      radius: 78,
    },
    {
      id: 'forest-gate',
      kind: 'gate',
      x: 2510, y: 1010,
      title: 'The Town Path',
      target: 'town',
      requires: 'forest-memories',
      radius: 84,
      lines: [
        'A narrow path lined with lanterns leads out of the trees.',
        'The memories are still hiding. Look among the leaves a little longer.',
      ],
    },
  ]
  return objects
}

/** Memory Forest — memories hiding among the trees. */
export const forestArea: AreaConfig = {
  id: 'forest',
  name: 'The Memory Forest',
  subtitle: 'where the past rustles softly',
  width: 2600,
  height: 2000,
  spawn: { x: 420, y: 1010 },
  palette: {
    grass: 0x2f3b70,
    grassAlt: 0x394785,
    grassDark: 0x212a54,
    path: 0x5c639c,
    pathEdge: 0x41477a,
    water: 0x4b5ec7,
    waterAlt: 0x8ea4ff,
    bed: 0x284766,
    hedge: 0x224c59,
    trunk: 0x442b47,
    canopy: 0x2d4996,
    canopyAlt: 0x8b6cd4,
    glow: 0xc4b5fd,
  },
  paths: [
    { x: 150, y: 950, w: 2300, h: 120 },
    { x: 1190, y: 200, w: 120, h: 760 },
    { x: 1190, y: 1070, w: 120, h: 730 },
    { x: 380, y: 560, w: 810, h: 90 },
    { x: 1450, y: 1500, w: 800, h: 90 },
  ],
  water: [{ x: 2010, y: 260, w: 320, h: 250 }],
  beds: [{ x: 300, y: 250, w: 620, h: 90 }],
  hedges: [
    { x: 880, y: 300, w: 40, h: 210 },
    { x: 1560, y: 260, w: 40, h: 220 },
    { x: 880, y: 1360, w: 40, h: 220 },
    { x: 2040, y: 1320, w: 40, h: 200 },
  ],
  trees: [
    { x: 180, y: 220, variant: 'night' }, { x: 240, y: 620, variant: 'cherry' }, { x: 170, y: 1420, variant: 'night' },
    { x: 520, y: 100, variant: 'lavender' }, { x: 900, y: 130, variant: 'night' }, { x: 1480, y: 100, variant: 'cherry' },
    { x: 1880, y: 140, variant: 'night' }, { x: 2320, y: 180, variant: 'lavender' }, { x: 2500, y: 520, variant: 'night' },
    { x: 2440, y: 900, variant: 'cherry' }, { x: 2500, y: 1300, variant: 'night' }, { x: 2380, y: 1720, variant: 'lavender' },
    { x: 1960, y: 1820, variant: 'night' }, { x: 1580, y: 1880, variant: 'cherry' }, { x: 1080, y: 1840, variant: 'night' },
    { x: 620, y: 1820, variant: 'lavender' }, { x: 260, y: 1780, variant: 'night' }, { x: 560, y: 760, variant: 'cherry' },
    { x: 980, y: 820, variant: 'night' }, { x: 1640, y: 700, variant: 'lavender' }, { x: 1880, y: 1620, variant: 'night' },
    { x: 720, y: 1300, variant: 'night' }, { x: 1360, y: 1280, variant: 'cherry' },
  ],
  props: [
    { kind: 'giant-mushroom', x: 480, y: 880 },
    { kind: 'glow-mushroom', x: 1120, y: 420, glowColor: 0x22d3ee },
    { kind: 'giant-mushroom', x: 1780, y: 1120 },
    { kind: 'glow-mushroom', x: 2060, y: 1520, glowColor: 0xf472b6 },
    { kind: 'campfire', x: 1380, y: 890 },
    { kind: 'log', x: 760, y: 1160 },
    { kind: 'log', x: 1720, y: 880 },
    { kind: 'lamp-string', x: 700, y: 1000, glowColor: 0xf9a8d4 },
    { kind: 'lamp-double', x: 1860, y: 1000, glowColor: 0xa5f3fc },
    { kind: 'heart-bench', x: 1480, y: 1040 },
    { kind: 'pond-lotus', x: 2150, y: 380 },
    { kind: 'sign', x: 980, y: 1010 },
  ],
  objects: objectList(),
  quests: [
    {
      id: 'forest-memories',
      title: 'Gather the lost memories',
      description: 'Four memories are hidden among the trees.',
      target: 4,
      reward: 'The path to the little town opens',
      unlocks: 'town',
    },
  ],
  ambient: 'fireflies',
}
