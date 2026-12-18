import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/cn'

const blooms = [
  { id: 'rose', name: 'Rose', color: '#e9a8bf' },
  { id: 'lavender', name: 'Lavender', color: '#c9b6e8' },
  { id: 'daisy', name: 'Daisy', color: '#fff8f1' },
  { id: 'tulip', name: 'Tulip', color: '#f6d7a7' },
  { id: 'lily', name: 'Lily', color: '#d9c7f0' },
  { id: 'peony', name: 'Peony', color: '#f4cada' },
]

const PATTERNS = [
  ['rose', 'lavender', 'daisy', 'tulip'],
  ['daisy', 'peony', 'lily', 'rose'],
  ['lavender', 'tulip', 'rose', 'daisy'],
]

interface Props {
  onWin: () => void
}

function pickPattern(): string[] {
  return PATTERNS[Math.floor(Math.random() * PATTERNS.length)]
}

/** Arrange four blooms in the order shown — wrong choices restart the vase. */
export function FlowerArrangement({ onWin }: Props) {
  const [pattern] = useState<string[]>(pickPattern)
  const [placed, setPlaced] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)

  function add(id: string) {
    if (wrong) return
    if (id === pattern[placed.length]) {
      const next = [...placed, id]
      setPlaced(next)
      if (next.length === pattern.length) onWin()
      return
    }
    setWrong(id)
    window.setTimeout(() => {
      setWrong(null)
      setPlaced([])
    }, 600)
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 flex items-center justify-between text-xs text-plum-soft">
        <span>Follow the little recipe</span>
        <span>{placed.length} / {pattern.length} placed</span>
      </div>

      <div className="rounded-[1.75rem] bg-blush-soft p-5 ring-1 ring-rose-gold/15">
        <p className="type-eyebrow text-dusty-rose-ink">The order</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {pattern.map((id, index) => {
            const bloom = blooms.find((item) => item.id === id)!
            const filled = placed[index] === id
            return (
              <div key={`${id}-${index}`} className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ring-1 transition-colors',
                    filled ? 'bg-plum text-cream ring-plum' : 'bg-cream/80 text-plum ring-rose-gold/20',
                  )}
                >
                  <span className="h-3 w-3 rounded-full ring-1 ring-plum/20" style={{ backgroundColor: bloom.color }} />
                  {bloom.name}
                  {filled && <Check size={12} aria-hidden="true" />}
                </span>
                {index < pattern.length - 1 && <span className="text-plum-muted">→</span>}
              </div>
            )
          })}
        </div>

        <div className="mt-6 flex min-h-32 items-end justify-center gap-1 rounded-2xl bg-cream/60 p-4 shadow-inner">
          <AnimatePresence>
            {placed.map((id, index) => {
              const bloom = blooms.find((item) => item.id === id)!
              return (
                <motion.span
                  key={`${id}-${index}`}
                  initial={{ opacity: 0, y: 30, scale: 0.6 }}
                  animate={{ opacity: 1, y: -index * 6, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-soft ring-2 ring-cream"
                  style={{ backgroundColor: bloom.color }}
                  aria-label={bloom.name}
                >
                  ✿
                </motion.span>
              )
            })}
          </AnimatePresence>
          {placed.length === 0 && (
            <span className="pb-3 text-xs text-plum-muted">Your vase is waiting…</span>
          )}
        </div>

        {wrong && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-dusty-rose-ink">
            <RotateCcw size={12} aria-hidden="true" /> Not this one — let us try again.
          </p>
        )}

        <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {blooms.map((bloom) => (
            <motion.button
              key={bloom.id}
              type="button"
              onClick={() => add(bloom.id)}
              whileTap={{ scale: 0.9 }}
              className={cn(
                'flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl bg-cream/80 text-[10px] font-medium text-plum ring-1 ring-rose-gold/15 transition-colors hover:bg-cream',
                wrong === bloom.id && 'ring-2 ring-rose',
              )}
            >
              <span className="h-6 w-6 rounded-full shadow-soft ring-1 ring-plum/10" style={{ backgroundColor: bloom.color }} />
              {bloom.name}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
