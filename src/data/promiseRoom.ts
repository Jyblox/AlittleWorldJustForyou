/** All Promise Room text lives here so the room itself never needs editing. */

export interface PromiseWish {
  id: string
  text: string
  icon: 'star' | 'heart' | 'sparkle'
}

export interface PromiseExperience {
  id: string
  title: string
  detail: string
  number: string
}

export interface PromiseVow {
  id: string
  title: string
  text: string
  signature: string
}

export const promiseIntro = {
  eyebrow: 'The Promise Room',
  title: 'A room made of everything we mean.',
  description:
    'Some promises are spoken loudly. These are the quiet ones we carry — the small, steady choices that make a life feel like ours.',
  note: 'step inside slowly, love',
}

export const futureWishes: PromiseWish[] = [
  { id: 'wish-1', text: 'To have a home with warm light and a table big enough for friends.', icon: 'star' },
  { id: 'wish-2', text: 'To keep dancing in kitchens even when the dinner is burning.', icon: 'sparkle' },
  { id: 'wish-3', text: 'To see the sea together and stay until the sky turns pink.', icon: 'heart' },
  { id: 'wish-4', text: 'To grow old still curious about the same tiny, beautiful things.', icon: 'star' },
  { id: 'wish-5', text: 'To always choose the honest conversation over the easy silence.', icon: 'sparkle' },
]

export const sharedExperiences: PromiseExperience[] = [
  {
    id: 'experience-1',
    number: '01',
    title: 'A slow Sunday ritual',
    detail: 'Sleep in, make too much coffee, and let the whole day belong to us.',
  },
  {
    id: 'experience-2',
    number: '02',
    title: 'The little road trip',
    detail: 'No grand plan — just a full tank, a good playlist and somewhere new.',
  },
  {
    id: 'experience-3',
    number: '03',
    title: 'A garden with our names',
    detail: 'Plant something together and watch it become part of the story.',
  },
  {
    id: 'experience-4',
    number: '04',
    title: 'Dinner under the stars',
    detail: 'A blanket, our favourite food and the kind of quiet only night gives.',
  },
  {
    id: 'experience-5',
    number: '05',
    title: 'A year of tiny adventures',
    detail: 'One new place, one new recipe, one new memory every month.',
  },
  {
    id: 'experience-6',
    number: '06',
    title: 'A very long morning',
    detail: 'No alarms, no hurry, just us and the light coming through the window.',
  },
]

export const personalPromises: PromiseVow[] = [
  {
    id: 'promise-1',
    title: 'The gentle promise',
    text: 'I promise to be gentle with your heart, especially on the days when you forget how precious it is.',
    signature: 'softly, always',
  },
  {
    id: 'promise-2',
    title: 'The honest promise',
    text: 'I promise to tell you the truth kindly, to ask the real questions, and to never make you guess where I stand.',
    signature: 'with an open heart',
  },
  {
    id: 'promise-3',
    title: 'The patient promise',
    text: 'I promise not to love you only on the easy days. I will stay steady through the ordinary and the hard.',
    signature: 'for all of it',
  },
  {
    id: 'promise-4',
    title: 'The forever promise',
    text: 'I promise to keep choosing us — in small ways every morning, and in big ways whenever life asks.',
    signature: 'again and again',
  },
]

export const promiseClosing = {
  eyebrow: 'one last thing',
  message:
    'If you forget everything else in this room, remember this: I am glad it is you. In this life and every quiet, imagined one after it.',
  signature: 'always, my love',
}
