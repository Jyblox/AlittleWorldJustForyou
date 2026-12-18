import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gift, RotateCcw, Sparkles, X } from 'lucide-react'
import { clearInput } from '../input'
import {
  closeMiniGame,
  getMiniGame,
  subscribeMiniGame,
  type MiniGameSession,
} from './bridge'
import { FlowerArrangement } from './games/FlowerArrangement'
import { HiddenHearts } from './games/HiddenHearts'
import { MemoryMatch } from './games/MemoryMatch'
import { SlidingPuzzle } from './games/SlidingPuzzle'
import { Trivia } from './games/Trivia'

function Game({ session, onWin }: { session: MiniGameSession; onWin: () => void }) {
  switch (session.game) {
    case 'memory-match':
      return <MemoryMatch onWin={onWin} />
    case 'hidden-hearts':
      return <HiddenHearts onWin={onWin} />
    case 'sliding-puzzle':
      return <SlidingPuzzle onWin={onWin} />
    case 'trivia':
      return <Trivia onWin={onWin} />
    case 'flower-arrangement':
      return <FlowerArrangement onWin={onWin} />
  }
}

/** One keyed panel per session, so every visit starts with fresh game state. */
function GamePanel({ session }: { session: MiniGameSession }) {
  const [won, setWon] = useState(false)
  const [round, setRound] = useState(0)
  const awarded = useRef(false)

  useEffect(() => {
    clearInput()
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      closeMiniGame()
      clearInput()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  function handleWin() {
    if (awarded.current) return
    awarded.current = true
    setWon(true)
    session.onWin?.()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-veil p-3 backdrop-blur-md sm:p-6"
      style={{ touchAction: 'manipulation' }}
      role="dialog"
      aria-modal="true"
      aria-label={session.title}
    >
      <motion.div
        initial={{ scale: 0.94, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 10 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className="paper-surface my-auto w-full max-w-3xl rounded-[1.75rem] p-5 shadow-lifted sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="type-eyebrow text-dusty-rose-ink">a little game for you</p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl text-plum sm:text-3xl">
              {session.title}
            </h2>
            {session.flavor && (
              <p className="mt-1 text-xs text-plum-soft">{session.flavor}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              closeMiniGame()
              clearInput()
            }}
            aria-label="Close game"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-rose-gold/20 transition-colors hover:bg-blush"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6">
          <Game
            key={round}
            session={session}
            onWin={handleWin}
          />
        </div>

        <AnimatePresence>
          {won && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mx-auto mt-6 max-w-md rounded-[1.5rem] bg-gradient-to-br from-blush via-cream to-blush-soft p-5 text-center ring-1 ring-rose-gold/25"
            >
              <motion.div
                animate={{ y: [0, -5, 0], rotate: [0, 6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream/70 text-dusty-rose-ink"
              >
                <Gift size={22} aria-hidden="true" />
              </motion.div>
              <p className="type-eyebrow mt-3 text-dusty-rose-ink">you did it</p>
              <p className="mt-1 text-sm font-medium text-plum">{session.reward}</p>
              <p className="mt-1 flex items-center justify-center gap-1.5 text-[11px] text-plum-soft">
                <Sparkles size={12} aria-hidden="true" /> Saved in your little world
              </p>
              <button
                type="button"
                onClick={() => {
                  setWon(false)
                  setRound((value) => value + 1)
                }}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-plum px-5 text-xs font-semibold text-cream transition-transform active:scale-95"
              >
                <RotateCcw size={13} aria-hidden="true" /> Play again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

/** Full-screen, replayable mini-games floating above the world. */
export function MiniGameHost() {
  const session = useSyncExternalStore(
    subscribeMiniGame,
    getMiniGame,
    getMiniGame,
  )

  return (
    <AnimatePresence>
      {session && <GamePanel key={session.id} session={session} />}
    </AnimatePresence>
  )
}
