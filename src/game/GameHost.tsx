import { useEffect, useRef, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gift, Sparkles } from 'lucide-react'
import type Phaser from 'phaser'
import { createGame } from './createGame'
import { clearInput } from './input'
import { getHud, setHud, subscribeHud } from './bridge'
import { MiniGameHost } from './minigames/MiniGameHost'
import { DialogueBox } from './ui/DialogueBox'
import { GameHud } from './ui/GameHud'
import { PauseMenu } from './ui/PauseMenu'
import { PhotoRevealModal } from './ui/PhotoRevealModal'
import { TouchControls } from './ui/TouchControls'

/** Temporary notices and quest rewards float above the canvas briefly. */
function Notices() {
  const hud = useSyncExternalStore(subscribeHud, getHud, getHud)

  useEffect(() => {
    if (!hud.toast) return
    const timer = window.setTimeout(() => setHud({ toast: null }), 2800)
    return () => window.clearTimeout(timer)
  }, [hud.toast])

  useEffect(() => {
    if (!hud.reward) return
    const timer = window.setTimeout(() => setHud({ reward: null }), 4200)
    return () => window.clearTimeout(timer)
  }, [hud.reward])

  return (
    <>
      <AnimatePresence>
        {hud.toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="pointer-events-none absolute inset-x-0 top-28 z-30 flex justify-center px-6"
          >
            <span className="max-w-sm rounded-full bg-cream/95 px-4 py-2 text-center text-xs font-medium text-plum shadow-lifted ring-1 ring-rose-gold/25">
              {hud.toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hud.reward && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center px-6"
          >
            <div className="relative w-full max-w-sm overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose via-dusty-rose to-plum p-8 text-center text-cream shadow-lifted ring-4 ring-cream/60">
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [0, 6, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream/20"
              >
                <Gift size={30} aria-hidden="true" />
              </motion.div>
              <Sparkles size={16} className="mx-auto mt-4 text-[#f6d7a7]" aria-hidden="true" />
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl">
                {hud.reward.title}
              </h3>
              <p className="mt-2 text-sm text-blush">{hud.reward.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

interface GameHostProps {
  onOpenCollection?: () => void
}

/** The real game screen: Phaser canvas plus a deliberately tiny interface. */
export function GameHost({ onOpenCollection }: GameHostProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)

  useEffect(() => {
    if (!mountRef.current) return
    const game = createGame(mountRef.current)
    gameRef.current = game
    return () => {
      clearInput()
      game.destroy(true)
      gameRef.current = null
    }
  }, [])

  return (
    <div
      className="game-screen fixed inset-0 overflow-hidden bg-[#1f2347]"
      style={{ touchAction: 'none', overscrollBehavior: 'none' }}
    >
      <div ref={mountRef} className="absolute inset-0" aria-label="Game world" />
      <GameHud
        onPause={() => setHud({ paused: true })}
        onJournal={() => setHud({ paused: true })}
      />
      <TouchControls />
      <DialogueBox />
      <PhotoRevealModal />
      <Notices />
      <MiniGameHost />
      <PauseMenu onOpenCollection={onOpenCollection} />
    </div>
  )
}
