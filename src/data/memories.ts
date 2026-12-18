import { getRuntimeAdventureContent } from '@/lib/adventure/runtime-content'

/**
 * Replace this sample content with your own memories.
 *
 * - Put personal photos in `public/memories/`.
 * - Update each `image` path below, e.g. `/memories/our-photo.jpg`.
 * - Dates should be ISO `YYYY-MM-DD` so the timeline can sort them.
 * - If an image is missing, the UI shows a decorative fallback instead.
 */

export const MEMORY_CATEGORIES = [
  'All',
  'Everyday',
  'Adventures',
  'Quiet Moments',
  'Milestones',
] as const

export type MemoryCategory = (typeof MEMORY_CATEGORIES)[number]
export type MemorySticker = 'heart' | 'star' | 'flower' | 'sparkle'

export interface Memory {
  id: string
  title: string
  date: string
  category: Exclude<MemoryCategory, 'All'>
  caption: string
  story: string
  image?: string
  imageAlt: string
  sticker: MemorySticker
  tint: string
}

export const defaultMemories: Memory[] = [
  {
    id: 'rainy-evening',
    title: 'The Rainy Evening',
    date: '2025-11-14',
    category: 'Everyday',
    caption: 'One umbrella. Two soaked shoes. The longest walk home.',
    story:
      'It started with a few drops and ended with us laughing under one small umbrella the whole way home. Neither of us wanted the walk to finish, so we took the long road and pretended the rain was part of the plan.\n\nI still remember the sound of it on the umbrella and the way you kept moving it to cover my shoulder. That is the part I keep coming back to — not the rain, but the care.',
    image: '/memories/rainy-evening.svg',
    imageAlt: 'Illustration of two silhouettes under an umbrella in the rain',
    sticker: 'heart',
    tint: 'from-[#f6e0e9] to-[#fff8f1]',
  },
  {
    id: 'kitchen-dance',
    title: 'Kitchen Dance',
    date: '2025-10-02',
    category: 'Everyday',
    caption: 'Dinner waited. We danced instead.',
    story:
      'The kettle was boiling, dinner was nearly ready, and then a song came on that we both knew by heart. Within seconds the kitchen became a dance floor with a very small audience and no rules at all.\n\nWe burned the sauce a little. I did not care then and I do not care now. Some evenings are perfect because they are imperfect together.',
    image: '/memories/kitchen-dance.svg',
    imageAlt: 'Illustration of a warm kitchen with two dancing figures',
    sticker: 'sparkle',
    tint: 'from-[#f7ead9] to-[#fff8f1]',
  },
  {
    id: 'first-snow',
    title: 'The First Snow',
    date: '2025-01-09',
    category: 'Adventures',
    caption: 'We stepped outside and the whole world had gone quiet.',
    story:
      'Everything looked softer in the early snow. We walked slowly, making the very first footprints in a blank street, and spoke in that gentle way people do when the world feels new.\n\nYou caught a snowflake on your sleeve and asked me to look. I looked at the snowflake, then at you, and decided I liked the second view better.',
    image: '/memories/first-snow.svg',
    imageAlt: 'Illustration of a snowy street at dawn',
    sticker: 'star',
    tint: 'from-[#e8eef5] to-[#fff8f1]',
  },
  {
    id: 'little-trip',
    title: 'Our Little Trip',
    date: '2026-03-22',
    category: 'Adventures',
    caption: 'A tiny map, a big day, nowhere we had to be.',
    story:
      'We picked a place on the map mostly because the name made us smile. There was no grand plan — just a train, a long lunch, and an afternoon spent wandering streets we had never seen before.\n\nThe best part was getting a little lost and finding a tiny bookshop with a cat asleep in the window. I remember thinking that anywhere with you is a good place to be lost.',
    image: '/memories/little-trip.svg',
    imageAlt: 'Illustration of a small train and a winding road',
    sticker: 'sparkle',
    tint: 'from-[#e8f0ec] to-[#fff8f1]',
  },
  {
    id: 'quiet-morning',
    title: 'A Quiet Morning',
    date: '2026-04-06',
    category: 'Quiet Moments',
    caption: 'Coffee, sunlight and absolutely nowhere else to be.',
    story:
      'No alarms, no rush, just sunlight coming slowly across the table. We sat with our coffee and said very little, which somehow felt like everything.\n\nI keep this memory on the days that move too quickly. It reminds me that the calm hours count too, and that I would choose a slow morning with you over any grand plan.',
    image: '/memories/quiet-morning.svg',
    imageAlt: 'Illustration of two cups on a sunlit table',
    sticker: 'flower',
    tint: 'from-[#f4edd8] to-[#fff8f1]',
  },
  {
    id: 'birthday-candles',
    title: 'Birthday Candles',
    date: '2025-08-18',
    category: 'Milestones',
    caption: 'Make a wish. I already had.',
    story:
      'The room went dim, the candles flickered, and everyone sang a little off-key. For one short second I closed my eyes and wished for something I already had sitting right beside me.\n\nYou blew out the candles with me, or maybe just after me, and the whole moment felt like a promise that there would be many more tables, many more candles, many more wishes.',
    image: '/memories/birthday-candles.svg',
    imageAlt: 'Illustration of a birthday cake with glowing candles',
    sticker: 'star',
    tint: 'from-[#f8dfd8] to-[#fff8f1]',
  },
  {
    id: 'garden-first-bloom',
    title: 'The First Bloom',
    date: '2026-05-11',
    category: 'Quiet Moments',
    caption: 'Something small and pink opened overnight.',
    story:
      'We found it while watering the garden — one perfect flower that had not been there the day before. You knelt down to look at it properly and smiled like you had been waiting for it all week.\n\nThat is how I want to live with you: noticing the small openings, the quiet changes, the things that bloom when nobody is watching.',
    image: '/memories/garden-first-bloom.svg',
    imageAlt: 'Illustration of a single pink flower in a garden',
    sticker: 'heart',
    tint: 'from-[#f8dce8] to-[#fff8f1]',
  },
  {
    id: 'midnight-walk',
    title: 'The Midnight Walk',
    date: '2026-06-30',
    category: 'Adventures',
    caption: 'The streetlights made a little path just for us.',
    story:
      'We went out for five minutes and stayed for an hour. The city felt softer at that hour, and every streetlight seemed to leave a warm place for us to walk through.\n\nWe talked about everything and nothing, and by the time we came home the quiet felt different — like the night had folded us into one of its own small memories.',
    image: '/memories/midnight-walk.svg',
    imageAlt: 'Illustration of a quiet street under warm streetlights',
    sticker: 'sparkle',
    tint: 'from-[#e7e3f2] to-[#fff8f1]',
  },
]

const runtimeContent = getRuntimeAdventureContent()
const runtimeMemories = runtimeContent?.memories
const runtimePhotos = (runtimeContent?.photos ?? []).filter((photo) => !photo.isDefault)

/** Use the active creator/recipient snapshot when the world is opened. */
const personalizedMemories: Memory[] = Array.isArray(runtimeMemories)
  ? runtimeMemories.map((item, index) => {
      const base = defaultMemories.find((memory) => memory.id === item.id)
        ?? defaultMemories[index % defaultMemories.length]
      return {
        ...base,
        id: item.id,
        title: item.title,
        date: item.date,
        caption: item.caption,
        story: item.story,
        image: item.image,
        imageAlt: item.imageAlt,
      }
    })
  : defaultMemories

/** Standalone creator photos are also visible in the recipient scrapbook. */
const uploadedPhotoMemories: Memory[] = runtimePhotos.map((photo, index) => ({
  ...defaultMemories[index % defaultMemories.length],
  id: photo.id,
  title: photo.title,
  date: new Date().toISOString().slice(0, 10),
  caption: photo.caption,
  story: photo.caption,
  image: photo.src,
  imageAlt: photo.title,
}))

export const memories: Memory[] = [...personalizedMemories, ...uploadedPhotoMemories]

export const memoriesById = Object.fromEntries(
  memories.map((memory) => [memory.id, memory]),
) as Record<string, Memory>
