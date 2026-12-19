import { flowers } from '@/data/flowers'
import type { AreaConfig, Point, WorldObjectDef } from '../types'

const flowerSpots: Point[] = [
  { x: 520, y: 960 },
  { x: 860, y: 970 },
  { x: 640, y: 360 },
  { x: 1020, y: 420 },
  { x: 1460, y: 420 },
  { x: 1960, y: 400 },
  { x: 2560, y: 460 },
  { x: 2740, y: 920 },
  { x: 2620, y: 1540 },
  { x: 1840, y: 1820 },
  { x: 1260, y: 1860 },
  { x: 740, y: 2040 },
]

function flowerObjects(): WorldObjectDef[] {
  return flowers.map((flower, index) => ({
    id: `flower-${flower.id}`,
    kind: 'flower',
    x: flowerSpots[index].x,
    y: flowerSpots[index].y,
    title: flower.name,
    message: flower.message,
    grants: flower.id,
    radius: 58,
  }))
}

const heartSpots: Point[] = [
  { x: 680, y: 785 }, // Right in front of the Secret Heart Shrine
  { x: 715, y: 1495 }, // Out on the wooden pier over the lake!
  { x: 2480, y: 615 }, // Beyond the arched wooden bridge in the mushroom grove
  { x: 1560, y: 2060 }, // Deep inside the South Hidden Rose Sanctuary
  { x: 2860, y: 1520 }, // In the Far-East Whispering Woods
]

function heartObjects(): WorldObjectDef[] {
  return heartSpots.map((spot, index) => ({
    id: `heart-${index + 1}`,
    kind: 'heart',
    x: spot.x,
    y: spot.y,
    title: 'A hidden heart',
    message: [
      'A glowing heart resting at the Secret Heart Shrine.',
      'A heart reflecting softly at the end of the wooden lake bridge.',
      'This heart wandered across the arched bridge into the mushroom grove.',
      'A heart tucked deep inside the hidden rose sanctuary.',
      'The fifth hidden heart! The magical eastern gate remembers you now.',
    ][index],
    quest: 'garden-hearts',
    radius: 56,
  }))
}

/**
 * The Enchanted Night Garden — built directly from the expanded visual
 * reference, with additional twilight groves beyond the frame to explore.
 */
export const gardenArea: AreaConfig = {
  id: 'garden',
  name: 'The Enchanted Garden',
  subtitle: 'underneath a lavender sky',
  width: 3200,
  height: 2400,
  spawn: { x: 1340, y: 1030 },
  palette: {
    grass: 0x3b4880,
    grassAlt: 0x465694,
    grassDark: 0x2c3663,
    path: 0x6f75ad,
    pathEdge: 0x4e558a,
    water: 0x5568d6,
    waterAlt: 0x8ea4ff,
    bed: 0x2d4d6e,
    hedge: 0x285763,
    trunk: 0x4f324d,
    canopy: 0x2d4996,
    canopyAlt: 0xf47bb3,
    glow: 0xf9a8d4,
  },
  paths: [
    // Central garden plaza & house front yard
    { x: 960, y: 900, w: 720, h: 250 },
    // Path toward the Heart Shrine
    { x: 640, y: 740, w: 340, h: 120 },
    // Path south to lake promenade & wooden bridge entrance
    { x: 650, y: 1120, w: 460, h: 110 },
    // Path east past campfire & witch's nook toward waterfall
    { x: 1620, y: 860, w: 360, h: 220 },
    // Path northeast across arched wooden bridge into expanded woods
    { x: 1920, y: 560, w: 860, h: 115 },
    // Far-east trail down to the magical gate and a spur to the fifth heart.
    { x: 2660, y: 620, w: 130, h: 1080 },
    { x: 2660, y: 1100, w: 500, h: 120 },
    { x: 2760, y: 1200, w: 130, h: 380 },
    { x: 2760, y: 1460, w: 250, h: 120 },
    // South stone path through the Flower-Covered Rose Gate into Hidden Sanctuary
    { x: 1490, y: 1150, w: 140, h: 980 },
    { x: 1120, y: 1780, w: 920, h: 120 },
    // North blossom overlook trail
    { x: 640, y: 380, w: 1340, h: 105 },
    { x: 1250, y: 460, w: 120, h: 460 },
  ],
  steppingStones: [
    { x: 890, y: 860 },
    { x: 825, y: 820 },
    { x: 760, y: 785 },
    { x: 1560, y: 1220 },
    { x: 1560, y: 1280 },
    { x: 1560, y: 1420 },
    { x: 1560, y: 1490 },
    { x: 1740, y: 1200 },
    { x: 1830, y: 1160 },
    { x: 1920, y: 1120 },
    { x: 2440, y: 615 },
    { x: 2520, y: 615 },
  ],
  water: [
    // South-West Magical Lake (from reference!)
    { x: 340, y: 1290, w: 720, h: 520 },
    // North-East Garden Stream (crossed by arched wooden bridge!)
    { x: 2220, y: 340, w: 120, h: 510 },
    // East Waterfall Pool
    { x: 2110, y: 1050, w: 190, h: 120 },
  ],
  walkableBridges: [
    // Wooden Pier / Bridge extending onto the SW lake
    { x: 645, y: 1260, w: 140, h: 270 },
    // Arched Wooden Bridge crossing the NE stream
    { x: 2160, y: 555, w: 240, h: 120 },
  ],
  beds: [
    { x: 400, y: 240, w: 460, h: 95 },
    { x: 1520, y: 240, w: 440, h: 95 },
    { x: 1160, y: 1620, w: 300, h: 95 },
    { x: 1680, y: 1620, w: 300, h: 95 },
    { x: 2800, y: 740, w: 240, h: 140 },
  ],
  hedges: [
    // Diagonal/stepped flowering hedges around the witch's garden & sanctuary
    { x: 1820, y: 685, w: 260, h: 42 },
    { x: 1240, y: 1440, w: 200, h: 42 },
    { x: 1680, y: 1440, w: 200, h: 42 },
    { x: 2460, y: 1280, w: 42, h: 220 },
  ],
  trees: [
    // Cherry blossom trees (matching reference corners & perimeter)
    { x: 450, y: 560, variant: 'cherry', scale: 1.1 },
    { x: 460, y: 920, variant: 'cherry', scale: 1.0 },
    { x: 270, y: 1220, variant: 'cherry', scale: 1.05 },
    { x: 2020, y: 1480, variant: 'cherry', scale: 1.15 },
    { x: 2180, y: 1700, variant: 'cherry', scale: 1.0 },
    { x: 980, y: 280, variant: 'cherry', scale: 0.95 },
    { x: 2540, y: 340, variant: 'cherry', scale: 1.05 },
    { x: 2940, y: 1440, variant: 'cherry', scale: 1.1 },
    { x: 840, y: 2160, variant: 'cherry', scale: 1.05 },
    { x: 1860, y: 2160, variant: 'cherry', scale: 1.0 },

    // Deep indigo night trees
    { x: 260, y: 420, variant: 'night', scale: 1.1 },
    { x: 760, y: 220, variant: 'night', scale: 1.0 },
    { x: 1380, y: 200, variant: 'night', scale: 1.1 },
    { x: 1820, y: 220, variant: 'night', scale: 1.05 },
    { x: 2120, y: 260, variant: 'night', scale: 1.1 },
    { x: 2960, y: 360, variant: 'night', scale: 1.1 },
    { x: 3020, y: 760, variant: 'night', scale: 1.0 },
    { x: 2980, y: 1820, variant: 'night', scale: 1.15 },
    { x: 2440, y: 1960, variant: 'night', scale: 1.05 },
    { x: 1420, y: 2240, variant: 'night', scale: 1.0 },
    { x: 420, y: 2060, variant: 'night', scale: 1.1 },
    { x: 200, y: 1620, variant: 'night', scale: 1.0 },
    { x: 220, y: 800, variant: 'night', scale: 0.95 },

    // Lavender & small pine accents
    { x: 1310, y: 1120, variant: 'pine', scale: 0.85 },
    { x: 1000, y: 840, variant: 'pine', scale: 0.75 },
    { x: 1140, y: 1940, variant: 'lavender', scale: 1.0 },
    { x: 2040, y: 1960, variant: 'lavender', scale: 1.0 },
    { x: 2680, y: 420, variant: 'lavender', scale: 0.95 },
  ],
  props: [
    // Centerpiece Purple-Roof Fantasy House
    { kind: 'house', x: 1120, y: 810 },
    // Secret Heart Shrine (NW)
    { kind: 'shrine', x: 680, y: 690 },
    // Wooden Lake Pier / Bridge with glowing amber lantern
    { kind: 'dock', x: 715, y: 1390 },
    // Arched Wooden Bridge over NE stream
    { kind: 'bridge-arch', x: 2280, y: 615 },
    // East Cliff Waterfall
    { kind: 'waterfall', x: 2205, y: 1030 },
    // Flower-Covered Rose Arch Gate (South path)
    { kind: 'rose-arch', x: 1560, y: 1370 },

    // Wooden picket fences along lake bank & paths
    { kind: 'fence-h', x: 500, y: 1265 },
    { kind: 'fence-h', x: 590, y: 1265 },
    { kind: 'fence-h', x: 870, y: 1265 },
    { kind: 'fence-h', x: 1380, y: 1380 },

    // Lake lotus & boat
    { kind: 'pond-lotus', x: 880, y: 1440 },
    { kind: 'pond-lotus', x: 820, y: 1620 },
    { kind: 'pond-lotus', x: 520, y: 1460 },
    { kind: 'boat', x: 480, y: 1660, scale: 0.95 },

    // Campfire & Stargazer Nook (matching reference!)
    { kind: 'campfire', x: 1540, y: 810 },
    { kind: 'cushions', x: 1395, y: 920 },
    { kind: 'hat-stand', x: 1345, y: 845 },
    { kind: 'telescope', x: 1705, y: 780 },
    { kind: 'giant-mushroom', x: 1775, y: 745 },
    { kind: 'cauldron', x: 1785, y: 965 },
    { kind: 'stepping-pads', x: 1855, y: 895 },
    { kind: 'birdhouse', x: 1640, y: 685 },

    // Central plaza details from reference
    { kind: 'balloon', x: 1280, y: 985 },
    { kind: 'flamingo', x: 1620, y: 1120 },
    { kind: 'rock', x: 1375, y: 1165 },
    { kind: 'pot', x: 1475, y: 1150 },
    { kind: 'fountain', x: 1125, y: 960, scale: 0.68 },
    { kind: 'sign', x: 1685, y: 1205 },

    // Glowing Streetlights (Double-globe, String-light poles, Triple-candle!)
    { kind: 'lamp-double', x: 960, y: 1055, glowColor: 0xa5f3fc },
    { kind: 'lamp-double', x: 870, y: 1205, glowColor: 0xa5f3fc },
    { kind: 'lamp-double', x: 1765, y: 1055, glowColor: 0xa5f3fc },
    { kind: 'lamp-double', x: 1860, y: 1020, glowColor: 0xa5f3fc },
    { kind: 'lamp-double', x: 1495, y: 645, glowColor: 0xc4b5fd },
    { kind: 'lamp-string', x: 1575, y: 1085, glowColor: 0xf9a8d4 },
    { kind: 'lamp-string', x: 1420, y: 685, glowColor: 0xf9a8d4 },
    { kind: 'lamp-string', x: 1995, y: 865, glowColor: 0xf9a8d4 },
    { kind: 'lamp-candle', x: 645, y: 940, glowColor: 0xf472b6 },
    { kind: 'lamp-candle', x: 1215, y: 1185, glowColor: 0xf472b6 },
    { kind: 'lamp-candle', x: 1755, y: 1235, glowColor: 0xf472b6 },
    { kind: 'lamp-double', x: 1440, y: 1650, glowColor: 0xa5f3fc },
    { kind: 'lamp-string', x: 2560, y: 615, glowColor: 0xf9a8d4 },
    { kind: 'lamp-double', x: 2820, y: 1100, glowColor: 0xa5f3fc },

    // Planters, Heart Benches, Glowing Mushrooms
    { kind: 'planter', x: 1975, y: 1140 },
    { kind: 'planter', x: 1660, y: 1225 },
    { kind: 'heart-bench', x: 2055, y: 1090 },
    { kind: 'heart-bench', x: 720, y: 580 },
    { kind: 'bench', x: 1280, y: 1920 },
    { kind: 'bench', x: 1840, y: 1920 },
    { kind: 'glow-mushroom', x: 2010, y: 620, glowColor: 0x22d3ee },
    { kind: 'glow-mushroom', x: 2440, y: 740, glowColor: 0xf472b6 },
    { kind: 'glow-mushroom', x: 2580, y: 980, glowColor: 0x22d3ee },
    { kind: 'glow-mushroom', x: 1220, y: 2040, glowColor: 0xf472b6 },
    { kind: 'statue', x: 1560, y: 1650 },
  ],
  objects: [
    ...heartObjects(),
    ...flowerObjects(),
    {
      id: 'house-door-note',
      kind: 'note',
      x: 1165,
      y: 865,
      title: 'The Purple Cottage Door',
      portrait: 'self',
      message:
        'Warm lavender light spills through the arched door. Inside, a kettle is humming and a framed note reads: "Always home when you are here."',
      radius: 72,
    },
    {
      id: 'memory-photo',
      kind: 'memory',
      x: 920,
      y: 440,
      title: 'A photograph in the blossoms',
      message:
        'A memory surfaced: the rainy evening we laughed under one umbrella all the way home.',
      grants: 'rainy-evening',
      imageUrl: '/memories/rainy-evening.svg',
      radius: 64,
    },
    {
      id: 'letter-envelope',
      kind: 'letter',
      x: 1910,
      y: 1910,
      title: 'A sealed envelope',
      message:
        'A letter for the days you miss me. It has been kept safe in the southern rose sanctuary.',
      grants: 'miss-me',
      radius: 64,
    },
    {
      id: 'garden-gift-moon',
      kind: 'gift',
      x: 2060,
      y: 1150,
      title: 'Waterfall Ribbon Gift',
      message:
        'A tiny silver-wrapped box tucked beside the glowing waterfall bench: "For all the quiet nights we will share."',
      radius: 64,
    },
    {
      id: 'secret-star',
      kind: 'star',
      x: 2860,
      y: 1840,
      title: 'A fallen twilight star',
      message: 'A secret star resting where the lantern trail meets the outer woods.',
      radius: 58,
    },
    {
      id: 'garden-flower-puzzle',
      kind: 'puzzle',
      x: 1560,
      y: 1850,
      title: 'Sanctuary Flower Table',
      message: 'Fresh twilight blooms wait on a garden table. Shall we arrange a bouquet?',
      game: 'flower-arrangement',
      reward: 'A moonlit bouquet arranged by hand',
      radius: 72,
    },
    {
      id: 'witch-stargazer',
      kind: 'npc',
      x: 1875,
      y: 820,
      title: 'The Stargazer Witch',
      portrait: 'witch',
      lines: [
        'Good evening, little wanderer. The garden lanterns shine brighter whenever you visit.',
        'Five glowing hearts are tucked around the shrine, the lake bridge, the mushroom grove, and the rose sanctuary.',
        'Cross the wooden pier or the arched bridge to explore, and bring all five hearts home to wake the eastern gate!',
      ],
      radius: 82,
    },
    {
      id: 'gardener',
      kind: 'npc',
      x: 1410,
      y: 1670,
      title: 'The Night Gardener',
      portrait: 'gardener',
      lines: [
        'You found your way past the rose-covered gate!',
        'You can also place your own photographs, letters, flowers, and hidden messages anywhere in this world from the pause menu.',
      ],
      radius: 78,
    },
    {
      id: 'garden-gate',
      kind: 'gate',
      x: 3040,
      y: 1160,
      title: 'The Magical Gate',
      target: 'forest',
      requires: 'garden-hearts',
      radius: 88,
      lines: [
        'A flower-covered gate glowing with purple starlight leads deeper into the Memory Forest.',
        'Not yet, love. Find all five hidden hearts in the garden first.',
      ],
    },
  ],
  quests: [
    {
      id: 'garden-hearts',
      title: 'Find the hidden hearts',
      description: 'Five glowing hearts wait across the shrine, lake bridge, mushrooms, and sanctuary.',
      target: 5,
      reward: 'The magical gate opens',
      unlocks: 'forest',
    },
  ],
  ambient: 'petals',
}
