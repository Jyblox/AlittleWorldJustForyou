/** Replace these sample questions with your own whenever you like. */
export interface TriviaQuestion {
  question: string
  choices: string[]
  answer: number
  hint: string
}

export const triviaQuestions: TriviaQuestion[] = [
  {
    question: 'Where did our very first long conversation happen?',
    choices: ['In the garden', 'Over a late-night message', 'At the little lake'],
    answer: 1,
    hint: 'It was the kind of talk that made the hours disappear.',
  },
  {
    question: 'Which flower was the first to bloom for us?',
    choices: ['The First Rose', 'Moon Lily', 'Bluebell'],
    answer: 0,
    hint: 'Its name says it was the very first.',
  },
  {
    question: 'What do I like most about quiet moments with you?',
    choices: ['They are perfect silences', 'They are full of plans', 'They never happen'],
    answer: 0,
    hint: 'The silences feel like home.',
  },
  {
    question: 'Which memory involves an umbrella?',
    choices: ['Kitchen dance', 'Rainy evening', 'First snow'],
    answer: 1,
    hint: 'We laughed all the way home.',
  },
  {
    question: 'What is the secret place made of?',
    choices: ['Only memories', 'Notes telling you how much you matter', 'Old photographs'],
    answer: 1,
    hint: 'Every little thing was a note.',
  },
]
