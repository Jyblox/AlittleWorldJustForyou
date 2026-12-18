import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Heart, X } from 'lucide-react'
import { triviaQuestions } from '@/data/trivia'
import { cn } from '@/lib/cn'

interface Props {
  onWin: () => void
}

const PASS_MARK = 4

/** Five real questions with immediate feedback and a passing score. */
export function Trivia({ onWin }: Props) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)

  const question = triviaQuestions[index]

  function answer(selected: number) {
    if (choice !== null) return
    setChoice(selected)
    if (selected === question.answer) setScore((value) => value + 1)
  }

  function next() {
    if (index < triviaQuestions.length - 1) {
      setIndex(index + 1)
      setChoice(null)
      return
    }
    setFinished(true)
  }

  if (finished) {
    const passed = score >= PASS_MARK
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-md rounded-[1.75rem] bg-blush-soft p-8 text-center ring-1 ring-rose-gold/20"
      >
        <Heart size={34} className={cn('mx-auto', passed ? 'text-rose' : 'text-plum-soft')} fill={passed ? 'currentColor' : 'none'} aria-hidden="true" />
        <p className="type-eyebrow mt-4 text-dusty-rose-ink">Your score</p>
        <p className="font-[family-name:var(--font-display)] text-5xl text-plum">
          {score}<span className="text-2xl text-plum-soft">/{triviaQuestions.length}</span>
        </p>
        <p className="mt-3 text-sm text-plum-soft">
          {passed ? 'You know the little things by heart.' : `Try again — ${PASS_MARK} right answers opens the way.`}
        </p>
        {passed && (
          <button
            type="button"
            onClick={onWin}
            className="mt-6 min-h-11 rounded-full bg-plum px-7 text-sm font-semibold text-cream"
          >
            Collect your reward
          </button>
        )}
      </motion.div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-5 flex items-center justify-between text-xs text-plum-soft">
        <span>Question {index + 1} of {triviaQuestions.length}</span>
        <span>{score} correct</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-blush-soft">
        <div
          className="h-full rounded-full bg-rose transition-[width]"
          style={{ width: `${((index + (choice === null ? 0 : 1)) / triviaQuestions.length) * 100}%` }}
        />
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          className="mt-6"
        >
          <p className="font-[family-name:var(--font-display)] text-2xl text-plum">
            {question.question}
          </p>
          <div className="mt-5 grid gap-2.5">
            {question.choices.map((text, option) => {
              const isAnswer = option === question.answer
              const isChosen = option === choice
              const showResult = choice !== null
              return (
                <button
                  key={text}
                  type="button"
                  onClick={() => answer(option)}
                  disabled={showResult}
                  className={cn(
                    'flex min-h-12 items-center gap-3 rounded-2xl px-4 text-left text-sm ring-1 transition-colors',
                    showResult && isAnswer && 'bg-blush text-plum ring-rose',
                    showResult && isChosen && !isAnswer && 'bg-[#f4d9d9] text-plum ring-rose',
                    !showResult && 'bg-cream/70 text-plum ring-rose-gold/15 hover:bg-blush-soft',
                  )}
                >
                  <span className="flex-1">{text}</span>
                  {showResult && isAnswer && <Check size={17} className="text-dusty-rose-ink" aria-hidden="true" />}
                  {showResult && isChosen && !isAnswer && <X size={17} className="text-dusty-rose-ink" aria-hidden="true" />}
                </button>
              )
            })}
          </div>
          {choice !== null && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5">
              <p className="text-xs text-plum-muted">{question.hint}</p>
              <button
                type="button"
                onClick={next}
                className="mt-3 min-h-11 rounded-full bg-plum px-6 text-sm font-semibold text-cream"
              >
                {index === triviaQuestions.length - 1 ? 'See my score' : 'Next question'}
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
