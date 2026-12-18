import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, ChevronDown, Gamepad2, Sparkles } from 'lucide-react'
import { FloatingPetals } from '@/components/decorations/BackgroundDecorations'
import { Container } from '@/components/ui/Container'
import { games, type LittleGame, type MatchPair } from '@/data/games'
import { useGameCollection } from '@/hooks/useGameCollection'
import { cn } from '@/lib/cn'
import { fadeUp, stagger } from '@/lib/motion'

interface LittleGamesPageProps {
  onBack: () => void
}

interface GamePanelProps {
  game: LittleGame
  complete: (id: string) => boolean
  isComplete: (id: string) => boolean
}

function TruthGame({ game, complete, isComplete }: GamePanelProps) {
  const truths = game.truths ?? []
  const [revealed, setRevealed] = useState<string[]>([])

  useEffect(() => {
    if (truths.length > 0 && revealed.length === truths.length) complete(game.id)
  }, [truths.length, revealed.length, complete, game.id])

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        {truths.map((truth) => {
          const isRevealed = revealed.includes(truth.id)
          return (
            <button
              key={truth.id}
              type="button"
              data-truth-id={truth.id}
              aria-pressed={isRevealed}
              onClick={() =>
                setRevealed((current) =>
                  current.includes(truth.id)
                    ? current
                    : [...current, truth.id],
                )
              }
              className={cn(
                'paper-surface min-h-36 rounded-[1.25rem] p-4 text-center text-sm transition-transform hover:-translate-y-1',
                isRevealed ? 'text-plum' : 'text-plum-soft',
              )}
            >
              <span className="type-letter block text-2xl text-dusty-rose-ink">
                {isRevealed ? (truth.truth ? 'true' : 'not quite') : 'tap me'}
              </span>
              <span className="mt-3 block leading-relaxed">
                {isRevealed ? truth.reveal : truth.text}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-plum-muted">
        {revealed.length} of {truths.length} cards turned
        {isComplete(game.id) ? ' · completed and saved' : ''}
      </p>
    </div>
  )
}

const INSTANCE_IDS = ['pair1-a', 'pair2-a', 'pair1-b', 'pair2-b'] as const
const EMPTY_PAIRS: MatchPair[] = []

function MatchGame({ game, complete }: GamePanelProps) {
  // Stable fallback so the memo dependency never changes identity per render.
  const pairs = game.pairs ?? EMPTY_PAIRS
  const [flipped, setFlipped] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [locked, setLocked] = useState(false)

  const pairByInstance = useMemo(() => {
    const map: Record<string, string> = {}
    pairs.forEach((pair, index) => {
      map[INSTANCE_IDS[index * 2]] = pair.id
      map[INSTANCE_IDS[index * 2 + 1]] = pair.id
    })
    return map
  }, [pairs])

  useEffect(() => {
    if (matched.length === INSTANCE_IDS.length && INSTANCE_IDS.length > 0) {
      complete(game.id)
    }
  }, [matched.length, complete, game.id])

  function flip(instanceId: string) {
    if (locked || flipped.includes(instanceId) || matched.includes(instanceId)) {
      return
    }
    const next = [...flipped, instanceId]
    setFlipped(next)
    if (next.length < 2) return

    const [first, second] = next
    if (pairByInstance[first] === pairByInstance[second]) {
      setMatched((current) => [...current, first, second])
      setFlipped([])
      return
    }

    setLocked(true)
    window.setTimeout(() => {
      setFlipped([])
      setLocked(false)
    }, 800)
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-2 sm:max-w-xl">
        {INSTANCE_IDS.map((instanceId) => {
          const pairId = pairByInstance[instanceId]
          const pair = pairs.find((item) => item.id === pairId)
          const isUp =
            flipped.includes(instanceId) || matched.includes(instanceId)
          return (
            <button
              key={instanceId}
              type="button"
              data-match-card={instanceId}
              aria-label={isUp ? `Found ${pair?.label ?? 'pair'}` : 'Hidden card'}
              onClick={() => flip(instanceId)}
              className={cn(
                'paper-surface flex min-h-24 items-center justify-center rounded-[1rem] text-3xl transition-transform sm:min-h-28',
                isUp ? 'text-dusty-rose-ink' : 'text-plum-muted/30',
              )}
            >
              <span aria-hidden="true">{isUp ? (pair?.symbol ?? '♥') : '✦'}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-plum-muted">
        {matched.length / 2} of {pairs.length} pairs found
      </p>
    </div>
  )
}

function QuestGame({ game, complete, isComplete }: GamePanelProps) {
  const steps = game.steps ?? []
  const [step, setStep] = useState(0)
  const current = steps[Math.min(step, steps.length - 1)]

  function advance() {
    if (step < steps.length - 1) {
      setStep((value) => value + 1)
    } else {
      complete(game.id)
    }
  }

  return (
    <div>
      <div className="paper-surface rounded-[1.25rem] p-5">
        <p className="type-eyebrow text-dusty-rose-ink">
          step {Math.min(step + 1, steps.length)} of {steps.length}
        </p>
        <h3 className="type-heading mt-2 text-plum">{current?.title}</h3>
        <p className="type-body mt-2 text-plum-soft">{current?.text}</p>
        <button
          type="button"
          data-quest-step={step}
          onClick={advance}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 text-sm font-medium text-cream shadow-soft transition-[filter] hover:brightness-90"
        >
          {step < steps.length - 1 ? 'Next step' : 'Finish the quest'}
          <Sparkles size={15} aria-hidden="true" />
        </button>
      </div>
      {isComplete(game.id) && (
        <p className="mt-3 text-xs text-dusty-rose-ink">
          Quest complete — I knew you would make it.
        </p>
      )}
    </div>
  )
}

/** Three tiny games whose completions feed the shared progress record. */
export function LittleGamesPage({ onBack }: LittleGamesPageProps) {
  const { complete, isComplete, completed } = useGameCollection()
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_48%,color-mix(in_srgb,var(--color-blush)_55%,transparent)_100%)] pb-32">
      <div className="pointer-events-none absolute inset-0 opacity-55">
        <FloatingPetals />
      </div>

      <Container className="relative z-10 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-start justify-between gap-4"
          >
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/80 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20 transition-colors hover:bg-blush-soft"
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Back to Home World
            </button>
            <div className="surface-glass rounded-[1.5rem] px-5 py-3 text-center">
              <p className="type-eyebrow text-dusty-rose-ink">Games finished</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-2xl text-plum">
                {completed.length} / {games.length}
              </p>
            </div>
          </motion.div>

          <motion.header variants={fadeUp} className="mt-10 text-center">
            <p className="type-eyebrow text-dusty-rose-ink">Our Little Games</p>
            <h1 className="type-title mt-3 text-[clamp(2.2rem,6vw,3.7rem)] text-plum">
              A little playfulness, just for us.
            </h1>
            <p className="type-body mx-auto mt-4 max-w-xl text-plum-soft">
              Tiny games with soft endings. Every one you finish is saved for
              the next time you visit.
            </p>
          </motion.header>

          <motion.section variants={fadeUp} className="mt-10 grid gap-5">
            {games.map((game) => {
              const open = openId === game.id
              const done = isComplete(game.id)
              return (
                <div key={game.id} className="paper-surface rounded-[1.75rem] p-4 sm:p-6">
                  <button
                    type="button"
                    data-game-id={game.id}
                    aria-expanded={open}
                    onClick={() => setOpenId((current) => (current === game.id ? null : game.id))}
                    className="flex w-full items-center gap-4 text-left"
                  >
                    <span
                      className={cn(
                        'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-white/80',
                        game.accent,
                      )}
                    >
                      <Gamepad2 size={24} className="text-plum" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="type-eyebrow text-dusty-rose-ink">
                        {game.tagline}
                      </span>
                      <span className="type-heading mt-1 block text-plum">
                        {game.title}
                      </span>
                      <span className="mt-1 block text-xs text-plum-soft">
                        {game.description}
                      </span>
                    </span>
                    {done && (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum text-cream">
                        <Check size={16} aria-hidden="true" />
                      </span>
                    )}
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: open ? 180 : 0 }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-blush"
                    >
                      <ChevronDown size={17} />
                    </motion.span>
                  </button>

                  {open && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-5 overflow-hidden"
                    >
                      {game.kind === 'truths' && (
                        <TruthGame
                          game={game}
                          complete={complete}
                          isComplete={isComplete}
                        />
                      )}
                      {game.kind === 'match' && (
                        <MatchGame
                          game={game}
                          complete={complete}
                          isComplete={isComplete}
                        />
                      )}
                      {game.kind === 'quest' && (
                        <QuestGame
                          game={game}
                          complete={complete}
                          isComplete={isComplete}
                        />
                      )}
                    </motion.div>
                  )}
                </div>
              )
            })}
          </motion.section>
        </motion.div>
      </Container>
    </div>
  )
}
