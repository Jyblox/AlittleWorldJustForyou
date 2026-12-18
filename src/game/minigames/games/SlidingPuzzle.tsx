import { useState } from 'react'
import { motion } from 'framer-motion'
import { Move } from 'lucide-react'
import {
  createShuffle,
  isSolved,
  neighbours,
  slide,
  type Tiles,
} from './sliding'

interface Props {
  onWin: () => void
}

/** A genuinely sliding 3×3 picture puzzle. */
export function SlidingPuzzle({ onWin }: Props) {
  const [tiles, setTiles] = useState<Tiles>(createShuffle)
  const [moves, setMoves] = useState(0)
  const [done, setDone] = useState(false)

  function choose(index: number) {
    if (done) return
    const next = slide(tiles, index)
    if (!next) return
    setTiles(next)
    setMoves((count) => count + 1)
    if (isSolved(next)) {
      setDone(true)
      onWin()
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-4 flex items-center justify-between text-xs text-plum-soft">
        <span className="flex items-center gap-1.5"><Move size={13} aria-hidden="true" /> Tap a tile next to the gap</span>
        <span>{moves} moves</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 rounded-[1.5rem] bg-blush-soft p-2.5 shadow-inner ring-1 ring-rose-gold/15">
        {tiles.map((value, index) => {
          const row = Math.floor((value - 1) / 3)
          const col = (value - 1) % 3
          const movable = neighbours(tiles.indexOf(0)).includes(index)
          return (
            <motion.button
              key={value}
              type="button"
              aria-label={value === 0 ? 'Empty space' : `Tile ${value}`}
              onClick={() => choose(index)}
              disabled={value === 0 || !movable}
              layout
              className={`relative aspect-square overflow-hidden rounded-xl shadow-soft ring-1 ring-cream/60 transition-opacity ${
                value === 0
                  ? 'cursor-default bg-plum/10 opacity-0'
                  : movable
                    ? 'hover:brightness-105'
                    : 'cursor-default opacity-70'
              }`}
              style={{
                background: 'linear-gradient(135deg, #f4cada 0%, #d9c7f0 45%, #b9e0e8 100%)',
                backgroundSize: '300% 300%',
                backgroundPosition: `${col * 50}% ${row * 50}%`,
              }}
            >
              {value !== 0 && (
                <span className="absolute inset-0 flex items-end justify-start p-2 font-[family-name:var(--font-display)] text-2xl text-plum/70">
                  {value}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>
      <p className="mt-3 text-center text-[11px] text-plum-muted">
        {done ? 'The picture is whole again.' : 'Put the sunrise back in order.'}
      </p>
    </div>
  )
}
