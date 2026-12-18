export const FLOWER_KINDS = [
  'rose',
  'tulip',
  'daisy',
  'lily',
  'lavender',
  'peony',
  'blossom',
  'anemone',
  'orchid',
  'hyacinth',
  'cosmos',
  'bluebell',
] as const

export type FlowerKind = (typeof FLOWER_KINDS)[number]

export interface Flower {
  id: string
  name: string
  kind: FlowerKind
  message: string
  initiallyLocked?: boolean
  accent: string
  position: string
  delay: string
}

export const flowers: Flower[] = [
  {
    id: 'rose-01',
    name: 'The First Rose',
    kind: 'rose',
    message: 'The day I met you, the world became a little warmer.',
    accent: 'from-[#fff1f5] to-[#f3cada]',
    position: 'sm:top-[3%] sm:left-[6%]',
    delay: '0s',
  },
  {
    id: 'tulip-02',
    name: 'Quiet Tulip',
    kind: 'tulip',
    message: 'I like the silences with you best. They feel like home.',
    accent: 'from-[#fff3e9] to-[#f0d4c0]',
    position: 'sm:top-[8%] sm:right-[8%]',
    delay: '0.6s',
  },
  {
    id: 'daisy-03',
    name: 'Small Daisy',
    kind: 'daisy',
    message: 'You make ordinary mornings feel like something to celebrate.',
    accent: 'from-[#fffdf4] to-[#f3e8bd]',
    position: 'sm:top-[18%] sm:left-[28%]',
    delay: '1.2s',
  },
  {
    id: 'lily-04',
    name: 'Moon Lily',
    kind: 'lily',
    message: 'Somewhere in the quiet, I am always thinking of you.',
    initiallyLocked: true,
    accent: 'from-[#f8f4ff] to-[#ddd2ef]',
    position: 'sm:top-[23%] sm:right-[25%]',
    delay: '1.8s',
  },
  {
    id: 'lavender-05',
    name: 'Lavender Hush',
    kind: 'lavender',
    message: 'If calm had a scent, it would smell like the hours beside you.',
    accent: 'from-[#f5f2fd] to-[#d8cdea]',
    position: 'sm:top-[34%] sm:left-[8%]',
    delay: '0.9s',
  },
  {
    id: 'peony-06',
    name: 'Soft Peony',
    kind: 'peony',
    message: 'You are the soft place I did not know I was looking for.',
    accent: 'from-[#fff0f4] to-[#f0bfd0]',
    position: 'sm:top-[39%] sm:right-[10%]',
    delay: '1.5s',
  },
  {
    id: 'blossom-07',
    name: 'Hidden Blossom',
    kind: 'blossom',
    message: 'There is a tiny part of my heart that only blooms for you.',
    initiallyLocked: true,
    accent: 'from-[#fff4f7] to-[#f6d0dd]',
    position: 'sm:top-[50%] sm:left-[30%]',
    delay: '2.1s',
  },
  {
    id: 'anemone-08',
    name: 'Red Anemone',
    kind: 'anemone',
    message: 'Even the small, wild moments are better with your hand in mine.',
    accent: 'from-[#fff1ef] to-[#e8b9bc]',
    position: 'sm:top-[55%] sm:right-[30%]',
    delay: '0.3s',
  },
  {
    id: 'orchid-09',
    name: 'Patient Orchid',
    kind: 'orchid',
    message: 'Good things take time. You were always worth waiting for.',
    accent: 'from-[#fdf3fa] to-[#e2c3dd]',
    position: 'sm:top-[65%] sm:left-[14%]',
    delay: '1.1s',
  },
  {
    id: 'hyacinth-10',
    name: 'Dream Hyacinth',
    kind: 'hyacinth',
    message: 'I hope your dreams are gentle tonight. I will be in them.',
    initiallyLocked: true,
    accent: 'from-[#f1f4ff] to-[#c9d4ee]',
    position: 'sm:top-[70%] sm:right-[14%]',
    delay: '1.7s',
  },
  {
    id: 'cosmos-11',
    name: 'Little Cosmos',
    kind: 'cosmos',
    message: 'Wherever we are, that is my favourite place to be.',
    accent: 'from-[#fff6ef] to-[#edc3ba]',
    position: 'sm:top-[80%] sm:left-[36%]',
    delay: '0.7s',
  },
  {
    id: 'bluebell-12',
    name: 'Final Bluebell',
    kind: 'bluebell',
    message: 'And after all the petals fall, I will still choose you.',
    initiallyLocked: true,
    accent: 'from-[#f3f6ff] to-[#c6d2e8]',
    position: 'sm:top-[84%] sm:right-[36%]',
    delay: '2.3s',
  },
]

export const flowerIds = flowers.map((flower) => flower.id)

export const initiallyUnlockedIds = flowers
  .filter((flower) => !flower.initiallyLocked)
  .map((flower) => flower.id)

export function isUnlockedInitially(id: string) {
  return !flowers.some(
    (flower) => flower.id === id && flower.initiallyLocked,
  )
}
