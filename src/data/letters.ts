import { getRuntimeAdventureContent } from '@/lib/adventure/runtime-content'

/**
 * Edit these letters freely — the components read only this file.
 * `unlocked` controls whether a letter can be opened on first visit.
 * Unlocking progress is saved locally on this device.
 */

export const LETTER_CATEGORIES = [
  'Open When You Miss Me',
  'Open When You Need Encouragement',
  'Open When You Want To Smile',
  "My Valentine's Letter",
  'A Letter For Our Future',
] as const

export type LetterCategory = (typeof LETTER_CATEGORIES)[number]

export interface Letter {
  id: string
  category: LetterCategory
  title: string
  shortTitle: string
  eyebrow: string
  accent: string
  seal: string
  unlocked: boolean
  paragraphs: string[]
  closing: string
  signature: string
}

export const defaultLetters: Letter[] = [
  {
    id: 'miss-me',
    category: 'Open When You Miss Me',
    title: 'Open When You Miss Me',
    shortTitle: 'Miss Me',
    eyebrow: 'for the ache of missing someone',
    accent: 'from-[#fff1f6] to-[#f4cada]',
    seal: '♥',
    unlocked: true,
    paragraphs: [
      'If you are missing me right now, then I am probably missing you in the exact same way. It never feels like a small thing, and I never want it to.',
      'Close your eyes for a second and remember the last time we laughed together. I am keeping that moment safe here for you, and I will keep making new ones to bring back to you.',
      'Until I can hold your hand again, let this letter sit close. A little paper promise that you are not as far from me as you feel.',
    ],
    closing: 'Missing you is just loving you with nowhere to go.',
    signature: 'always yours',
  },
  {
    id: 'encouragement',
    category: 'Open When You Need Encouragement',
    title: 'Open When You Need Encouragement',
    shortTitle: 'Encouragement',
    eyebrow: 'for a day that feels too heavy',
    accent: 'from-[#fff6ea] to-[#efd9be]',
    seal: '✦',
    unlocked: true,
    paragraphs: [
      'Today does not get to decide the whole story. You are allowed to be tired, to be worried, to have a hard morning — and you are still doing beautifully.',
      'I wish I could sit beside you and put a hand on your shoulder. Since I cannot, I am sending all the steadiness I have. Borrow it for as long as you need.',
      'Look at what you have already carried. One breath, one small step, one kind thought toward yourself. That is enough for now. I am proud of you, and I will keep being proud of you.',
    ],
    closing: 'You are not behind. You are still becoming.',
    signature: 'in your corner, always',
  },
  {
    id: 'smile',
    category: 'Open When You Want To Smile',
    title: 'Open When You Want To Smile',
    shortTitle: 'Smile',
    eyebrow: 'for a tiny lift of the heart',
    accent: 'from-[#fffbeb] to-[#f5e3ad]',
    seal: '☀',
    unlocked: true,
    paragraphs: [
      'Here is a very serious reminder: you once laughed so hard at something silly that you had to sit down. I have never forgotten it. I hope you can feel that same ridiculous joy right now.',
      'Also, I fully believe that toast is a complete meal if you believe in it enough. And if anyone asks, I am the official guardian of the last bite of dessert.',
      'Most of all, I love the way your face changes when something delights you. I hope today gives you one small reason to make that face.',
    ],
    closing: 'If this letter made you smile even a little, it did its job.',
    signature: 'your favourite silly person',
  },
  {
    id: 'valentine',
    category: "My Valentine's Letter",
    title: "My Valentine's Letter",
    shortTitle: 'Valentine',
    eyebrow: 'a letter sealed with every heart',
    accent: 'from-[#fff0f4] to-[#f0b8cc]',
    seal: '♥',
    unlocked: false,
    paragraphs: [
      'If I had to choose one word for us, it would be tenderness. Not the loud kind — the everyday kind that notices, waits, forgives and comes back.',
      'You have made ordinary dates feel like celebrations. A shared meal, a quiet walk, a look across a room — somehow you turn them into the things I want to remember forever.',
      'So this is my valentine, but really it is just the truth: of all the people and places and possible futures, I keep choosing you. I will keep choosing you tomorrow, too.',
    ],
    closing: 'Every love song sounds a little more like ours when you are here.',
    signature: 'yours, completely',
  },
  {
    id: 'future',
    category: 'A Letter For Our Future',
    title: 'A Letter For Our Future',
    shortTitle: 'Future',
    eyebrow: 'to be opened when the time is right',
    accent: 'from-[#f5f1ff] to-[#d9cdea]',
    seal: '✧',
    unlocked: false,
    paragraphs: [
      'Wherever we are when you open this, I hope we are still making room for wonder. Still taking the longer road sometimes. Still saying the small, honest things that matter.',
      'I hope we have kept our rituals — the tea, the late walks, the songs we sing badly in the car. I hope we have added new ones that belong only to the people we have become.',
      'And if life has been complicated, I hope you know this: every version of our future is one I want to meet. I would wait through all of them to get to you.',
    ],
    closing: 'The future is only a word until we live it together.',
    signature: 'still, and always, yours',
  },
]

const runtimeLetters = getRuntimeAdventureContent()?.letters

/** Use the active creator/recipient snapshot when the world is opened. */
export const letters: Letter[] = Array.isArray(runtimeLetters)
  ? runtimeLetters.map((item, index) => {
      const base = defaultLetters.find((letter) => letter.id === item.id)
        ?? defaultLetters[index % defaultLetters.length]
      return {
        ...base,
        id: item.id,
        title: item.title,
        shortTitle: item.shortTitle,
        preview: item.preview,
        paragraphs: [...item.body],
        closing: item.closing,
        signature: item.signature,
      }
    })
  : defaultLetters

export const lettersById = Object.fromEntries(
  letters.map((letter) => [letter.id, letter]),
) as Record<string, Letter>
