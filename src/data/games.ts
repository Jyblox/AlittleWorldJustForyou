/** All Little Games content lives here; the games screen only reads this file. */

export interface TruthCard {
  id: string
  text: string
  truth: boolean
  reveal: string
}

export interface QuestStep {
  id: string
  title: string
  text: string
}

export interface MatchPair {
  id: string
  symbol: string
  label: string
}

export interface LittleGame {
  id: string
  title: string
  tagline: string
  description: string
  accent: string
  kind: 'truths' | 'match' | 'quest'
  truths?: TruthCard[]
  pairs?: MatchPair[]
  steps?: QuestStep[]
}

export const games: LittleGame[] = [
  {
    id: 'two-truths',
    title: 'Two Truths',
    tagline: 'a tiny guessing game',
    description: 'Turn over each card to find the true thing about us.',
    accent: 'from-[#fff1f6] to-[#f4cada]',
    kind: 'truths',
    truths: [
      {
        id: 'truth-1',
        text: 'We once got lost and called it an adventure.',
        truth: true,
        reveal: 'True — and we still talk about that detour.',
      },
      {
        id: 'truth-2',
        text: 'I once won a very serious contest for eating toast.',
        truth: false,
        reveal: 'Not quite — but I would absolutely enter.',
      },
      {
        id: 'truth-3',
        text: 'I fell for you a little more every ordinary day.',
        truth: true,
        reveal: 'True. The ordinary days were the dangerous ones.',
      },
    ],
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    tagline: 'find the matching pair',
    description: 'Turn over two cards at a time and match all the pairs.',
    accent: 'from-[#fff8ea] to-[#efd9be]',
    kind: 'match',
    pairs: [
      { id: 'pair-rain', symbol: '☂', label: 'rainy walks' },
      { id: 'pair-song', symbol: '♫', label: 'our songs' },
    ],
  },
  {
    id: 'tiny-quest',
    title: 'Tiny Quest',
    tagline: 'three steps, one heart',
    description: 'Follow the little path to the end and claim your reward.',
    accent: 'from-[#f6f2ff] to-[#dfd3ee]',
    kind: 'quest',
    steps: [
      {
        id: 'step-1',
        title: 'The first step',
        text: 'Take a breath and think of one small thing that made you smile today.',
      },
      {
        id: 'step-2',
        title: 'The second step',
        text: 'Remember the last time we laughed together. Let it stay for a moment.',
      },
      {
        id: 'step-3',
        title: 'The last step',
        text: 'Keep that feeling. I am sending you all of mine, too.',
      },
    ],
  },
]

export const gameIds = games.map((game) => game.id)
