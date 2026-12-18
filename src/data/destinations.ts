import {
  Flower2,
  Gamepad2,
  Gift,
  Heart,
  Images,
  Mail,
  Sparkles,
  Star,
  Clock,
  BookOpen,
  Feather,
  Compass,
  type LucideIcon,
} from 'lucide-react'
import type { DestinationId } from '@/lib/routes'

export interface DestinationHighlight {
  title: string
  text: string
  icon: LucideIcon
}

export interface Destination {
  id: DestinationId
  title: string
  shortLabel: string
  tagline: string
  description: string
  icon: LucideIcon
  index: string
  accent: string
  gradient: string
  mapClass: string
  discovered: boolean
  isNew?: boolean
  note: string
  highlights: DestinationHighlight[]
}

export const destinations: Destination[] = [
  {
    id: 'garden',
    title: 'Love Garden',
    shortLabel: 'Garden',
    tagline: 'Where little things bloom',
    description:
      'Wander through the garden we are growing together. Every flower marks a moment we chose to keep.',
    icon: Flower2,
    index: '01',
    accent: 'bg-blush text-dusty-rose-ink ring-blush',
    gradient: 'from-blush-soft to-blush',
    mapClass: 'sm:top-[4%] sm:left-[4%] sm:-rotate-2',
    discovered: true,
    note: 'still growing, still beautiful',
    highlights: [
      { title: 'Blooming now', text: 'Seven little flowers are open today.', icon: Flower2 },
      { title: 'Garden journal', text: 'A note about the day we planted the first one.', icon: BookOpen },
      { title: 'Next bloom', text: 'Something pink is almost ready to open.', icon: Sparkles },
    ],
  },
  {
    id: 'memories',
    title: 'Our Memories',
    shortLabel: 'Memories',
    tagline: 'A shelf of favourite moments',
    description:
      'All the small, ordinary days that somehow became extraordinary because we shared them.',
    icon: Images,
    index: '02',
    accent: 'bg-[#e9eff2] text-[#526b74] ring-[#d6e3e8]',
    gradient: 'from-[#f0f6f8] to-[#e2edf1]',
    mapClass: 'sm:top-[17%] sm:right-[5%] sm:rotate-2',
    discovered: true,
    note: 'I keep these close',
    highlights: [
      { title: 'Rainy evening', text: 'We laughed under one umbrella all the way home.', icon: Images },
      { title: 'Little kitchen dance', text: 'Dinner waited while we danced instead.', icon: Heart },
      { title: 'Quiet morning', text: 'Coffee, sunlight and nowhere else to be.', icon: Star },
    ],
  },
  {
    id: 'games',
    title: 'Our Little Games',
    shortLabel: 'Games',
    tagline: 'A little playfulness',
    description:
      'Tiny games made just for us — silly, sweet and never too serious. Come and lose track of time.',
    icon: Gamepad2,
    index: '03',
    accent: 'bg-[#f1e8d8] text-[#8a6a4f] ring-[#e6d7bf]',
    gradient: 'from-[#fbf4e7] to-[#f0e3cd]',
    mapClass: 'sm:top-[37%] sm:left-[9%] sm:rotate-1',
    discovered: true,
    note: 'your turn, as always',
    highlights: [
      { title: 'Two truths', text: 'One of them is a secret from today.', icon: Sparkles },
      { title: 'Memory match', text: 'Find the pair that reminds you of us.', icon: Images },
      { title: 'Tiny quest', text: 'A three-step adventure around the garden.', icon: Compass },
    ],
  },
  {
    id: 'letters',
    title: 'Love Letters',
    shortLabel: 'Letters',
    tagline: 'Words kept safely',
    description:
      'Notes for days when you need a little more warmth. Open one slowly, like a small gift.',
    icon: Mail,
    index: '04',
    accent: 'bg-[#f3e3dc] text-[#8a5f52] ring-[#ead0c8]',
    gradient: 'from-[#fff2ea] to-[#f3ded6]',
    mapClass: 'sm:top-[52%] sm:right-[8%] sm:-rotate-2',
    discovered: false,
    isNew: true,
    note: 'sealed with every heart I have',
    highlights: [
      { title: 'For a cloudy day', text: 'A letter about the light that comes back.', icon: Mail },
      { title: 'Unsent note', text: 'Something I wrote but never gave you.', icon: Feather },
      { title: "Tomorrow's letter", text: 'Waiting quietly until the sun comes up.', icon: Clock },
    ],
  },
  {
    id: 'promise',
    title: 'The Promise Room',
    shortLabel: 'Promise',
    tagline: 'A room made of words',
    description:
      'The promises we made softly and mean deeply. A quiet place to remember what we chose.',
    icon: Heart,
    index: '05',
    accent: 'bg-[#f8dce8] text-[#954a67] ring-[#efc0d1]',
    gradient: 'from-[#fff2f7] to-[#f8dce8]',
    mapClass: 'sm:top-[69%] sm:left-[16%] sm:rotate-2',
    discovered: false,
    isNew: true,
    note: 'always, in every little way',
    highlights: [
      { title: 'The small promise', text: 'To notice the ordinary things together.', icon: Heart },
      { title: 'The patient promise', text: 'To be gentle on the difficult days.', icon: Sparkles },
      { title: 'The long promise', text: 'To keep choosing us, again and again.', icon: Star },
    ],
  },
  {
    id: 'surprise',
    title: 'Final Surprise',
    shortLabel: 'Surprise',
    tagline: 'Saved for the very end',
    description:
      'One last door in the garden. Peek inside when you are ready — there is something waiting.',
    icon: Gift,
    index: '06',
    accent: 'bg-[#efe3c9] text-[#7f5746] ring-[#e2d2b2]',
    gradient: 'from-[#fff8e9] to-[#efe3c9]',
    mapClass: 'sm:bottom-[3%] sm:right-[16%] sm:-rotate-1',
    discovered: false,
    note: 'close your eyes... no, peek',
    highlights: [
      { title: 'A wrapped box', text: 'It has your name written on the ribbon.', icon: Gift },
      { title: 'A hidden path', text: 'The garden keeps one secret corridor.', icon: Sparkles },
      { title: 'One more letter', text: 'Only to be opened at the very end.', icon: Mail },
    ],
  },
]

export const destinationById = Object.fromEntries(
  destinations.map((destination) => [destination.id, destination]),
) as Record<DestinationId, Destination>

export const discoveredCount = destinations.filter(
  (destination) => destination.discovered,
).length
