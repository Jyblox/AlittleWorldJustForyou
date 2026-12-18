import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Flower2, Heart, Leaf, Sparkles } from 'lucide-react'

const TOTAL = 8
const CELLS = 48

interface Cell {
  id: number
  heart: boolean
  icon: number
}

function createCells(): Cell[] {
  const cells: Cell[] = Array.from({ length: CELLS }, (_, id) => ({
    id,
    heart: false,
    icon: Math.floor(Math.random() * 3),
  }))
  const spots = new Set<number>()
  while (spots.size < TOTAL) spots.add(Math.floor(Math.random() * CELLS))
  spots.forEach((id) => {
    cells[id].heart = true
  })
  return cells
}

const decoys = [Flower2, Leaf, Sparkles]

interface Props {
  onWin: () => void
}

/** Eight real hearts hidden among forty-eight bits of clover. */
export function HiddenHearts({ onWin }: Props) {
  const [cells] = useState<Cell[]>(createCells)
  const [found, setFound] = useState<number[]>([])
  const [missed, setMissed] = useState<number[]>([])
  const foundSet = useMemo(() => new Set(found), [found])

  function pick(cell: Cell) {
    if (foundSet.has(cell.id)) return
    if (cell.heart) {
      const next = [...found, cell.id]
      setFound(next)
      if (next.length === TOTAL) onWin()
      return
    }
    setMissed((current) => [...current, cell.id])
    window.setTimeout(() => {
      setMissed((current) => current.filter((id) => id !== cell.id))
    }, 420)
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-4 flex items-center justify-between text-xs text-plum-soft">
        <span>Click the little hearts</span>
        <span>{found.length} / {TOTAL} found</span>
      </div>
      <div className="grid grid-cols-6 gap-1.5 rounded-[1.75rem] bg-gradient-to-br from-[#cfe0c7] to-[#e6efd9] p-3 shadow-inner sm:grid-cols-8 sm:gap-2 sm:p-4">
        {cells.map((cell) => {
          const Icon = decoys[cell.icon]
          const isFound = foundSet.has(cell.id)
          const isMissed = missed.includes(cell.id)
          return (
            <motion.button
              key={cell.id}
              type="button"
              aria-label={isFound ? 'Heart found' : 'A piece of clover'}
              onClick={() => pick(cell)}
              whileTap={{ scale: 0.86 }}
              animate={isMissed ? { rotate: [0, -12, 12, 0] } : { rotate: 0 }}
              className={`relative flex aspect-square items-center justify-center rounded-xl transition-colors ${
                isFound ? 'bg-blush shadow-soft' : 'hover:bg-cream/40'
              }`}
            >
              {cell.heart && !isFound ? (
                <Heart size={20} className="text-rose" fill="currentColor" aria-hidden="true" />
              ) : (
                <Icon size={17} className="text-[#7ea07b]" aria-hidden="true" />
              )}
              <AnimatePresence>
                {isFound && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute"
                  >
                    <Heart size={26} className="text-dusty-rose" fill="currentColor" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
