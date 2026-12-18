import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Flower2,
  Gift,
  Heart,
  Images,
  Mail,
  MessagesSquare,
  ScrollText,
  Sparkles,
  UserRound,
} from 'lucide-react'
import {
  getDialogue,
  hideDialogue,
  subscribeDialogue,
  type DialogueState,
} from '../bridge'
import type { PortraitKind } from '../ui-types'

const portraitIcon = {
  gardener: Flower2,
  witch: Sparkles,
  child: UserRound,
  cat: Heart,
  friend: MessagesSquare,
  self: Heart,
  letter: Mail,
  memory: Images,
  photo: Images,
  gift: Gift,
  flower: Flower2,
  note: ScrollText,
} as const

function Portrait({ kind }: { kind: PortraitKind }) {
  const Icon = portraitIcon[kind]
  return (
    <motion.div
      initial={{ scale: 0.7, rotate: -8 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blush to-rose text-plum shadow-soft ring-4 ring-cream/80 sm:h-20 sm:w-20"
    >
      <Icon size={28} aria-hidden="true" />
      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-plum text-cream">
        <Heart size={11} fill="currentColor" aria-hidden="true" />
      </span>
    </motion.div>
  )
}

/** One keyed panel per dialogue; remounting resets the typewriter naturally. */
function DialoguePanel({ dialogue }: { dialogue: DialogueState }) {
  const [line, setLine] = useState(0)
  const [shown, setShown] = useState('')
  const full = dialogue.lines[line] ?? ''

  useEffect(() => {
    if (shown.length >= full.length) return
    const timer = window.setInterval(() => {
      setShown(full.slice(0, shown.length + 1))
    }, 24)
    return () => window.clearInterval(timer)
  }, [full, shown])

  const advance = useCallback(() => {
    if (shown.length < full.length) {
      setShown(full)
      return
    }
    if (line < dialogue.lines.length - 1) {
      setLine(line + 1)
      setShown('')
      return
    }
    const done = dialogue.onDone
    hideDialogue()
    done?.()
  }, [dialogue, full, line, shown])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key.toLowerCase() === 'e'
      ) {
        event.preventDefault()
        advance()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance])

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:px-6 sm:pb-6"
    >
      <div className="paper-surface pointer-events-auto relative w-full max-w-2xl rounded-[1.75rem] p-5 shadow-lifted sm:p-6">
        <div className="flex items-start gap-4">
          <Portrait kind={dialogue.portrait ?? 'self'} />
          <div className="min-w-0 flex-1">
            <p className="type-eyebrow text-dusty-rose-ink">{dialogue.speaker}</p>
            <p className="type-body mt-2 min-h-[3.5rem] text-sm leading-relaxed text-plum sm:text-base">
              {shown}
              {shown.length < full.length && (
                <motion.span
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{ duration: 0.7, repeat: Infinity }}
                  className="ml-0.5 inline-block"
                >
                  |
                </motion.span>
              )}
            </p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-[11px] text-plum-muted">
                {line + 1} / {dialogue.lines.length}
              </span>
              <button
                type="button"
                onClick={advance}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-plum px-5 text-xs font-semibold text-cream transition-transform active:scale-95"
              >
                {line === dialogue.lines.length - 1 && shown.length === full.length
                  ? 'Close'
                  : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

/** Animated dialogue box used for NPCs, messages and discoveries. */
export function DialogueBox() {
  const dialogue = useSyncExternalStore(
    subscribeDialogue,
    getDialogue,
    getDialogue,
  )

  return (
    <AnimatePresence>
      {dialogue && <DialoguePanel key={dialogue.id} dialogue={dialogue} />}
    </AnimatePresence>
  )
}
