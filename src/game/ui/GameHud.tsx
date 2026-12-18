import { useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Flower2, Heart, Pause, ScrollText, Star } from 'lucide-react'
import { getHud, subscribeHud } from '../bridge'

interface GameHudProps {
  onPause: () => void
  onJournal: () => void
}

function Counter({ icon: Icon, value, total, tone }: {
  icon: typeof Heart
  value: number
  total: number
  tone: string
}) {
  return (
    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold ring-1 ${tone}`}>
      <Icon size={13} aria-hidden="true" />
      {value}/{total}
    </span>
  )
}

/** Deliberately small: the world, not the interface, is the screen. */
export function GameHud({ onPause, onJournal }: GameHudProps) {
  const hud = useSyncExternalStore(subscribeHud, getHud, getHud)

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 p-3 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="surface-glass pointer-events-auto max-w-[62vw] rounded-[1.25rem] px-4 py-2.5 shadow-soft sm:max-w-sm">
          <p className="type-eyebrow text-[9px] text-dusty-rose-ink">
            {hud.areaSubtitle}
          </p>
          <h2 className="truncate font-[family-name:var(--font-display)] text-base leading-tight text-plum sm:text-lg">
            {hud.areaName}
          </h2>
          {hud.quest && (
            <button
              type="button"
              onClick={onJournal}
              className="mt-2 flex w-full items-center gap-2 text-left"
            >
              <ScrollText size={13} className="shrink-0 text-rose-gold-ink" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-medium text-plum">
                  {hud.quest.complete ? '✓ ' : ''}{hud.quest.title}
                </span>
                <span className="mt-1 block h-1 overflow-hidden rounded-full bg-blush-soft">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-rose to-dusty-rose transition-[width] duration-500"
                    style={{ width: `${(hud.quest.done / hud.quest.target) * 100}%` }}
                  />
                </span>
              </span>
              <span className="shrink-0 text-[10px] tabular-nums text-plum-soft">
                {hud.quest.done}/{hud.quest.target}
              </span>
            </button>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="surface-glass hidden items-center gap-1 rounded-full px-2 py-1.5 sm:flex">
            <Counter icon={Heart} value={hud.hearts} total={hud.heartsTotal} tone="bg-blush-soft text-dusty-rose-ink ring-blush" />
            <Counter icon={Flower2} value={hud.flowers} total={hud.flowersTotal} tone="bg-cream/80 text-rose-gold-ink ring-rose-gold/20" />
            {hud.stars > 0 && (
              <Counter icon={Star} value={hud.stars} total={1} tone="bg-[#f6d7a7]/70 text-rose-gold-ink ring-[#f6d7a7]" />
            )}
          </div>
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className="surface-glass flex h-11 w-11 items-center justify-center rounded-full text-plum transition-transform active:scale-90"
          >
            <Pause size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {hud.prompt && !hud.paused && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+9.5rem)] flex justify-center px-4 sm:bottom-28"
          >
            <span className="rounded-full bg-plum/90 px-4 py-2 text-center text-xs font-medium text-cream shadow-lifted backdrop-blur-sm">
              <span className="mr-2 rounded-full bg-cream/20 px-1.5 py-0.5 text-[10px]">E</span>
              {hud.prompt}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
