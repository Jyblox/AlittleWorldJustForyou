import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, Lock, MailOpen, Sparkles } from 'lucide-react'
import { FloatingPetals } from '@/components/decorations/BackgroundDecorations'
import { Container } from '@/components/ui/Container'
import { LetterEnvelope } from '@/components/ui/LetterEnvelope'
import { LetterReadingModal } from '@/components/ui/LetterReadingModal'
import { letters } from '@/data/letters'
import { useLetterCollection } from '@/hooks/useLetterCollection'
import { getAdjacentLetter } from '@/lib/letters'
import { fadeUp, stagger } from '@/lib/motion'

interface LoveLettersPageProps {
  onBack: () => void
}

/** A little bureau of sealed letters, each saved locally when opened. */
export function LoveLettersPage({ onBack }: LoveLettersPageProps) {
  const { unlocked, unlock, isUnlocked } = useLetterCollection()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [justUnlocked, setJustUnlocked] = useState(false)

  const activeIndex = activeId
    ? letters.findIndex((letter) => letter.id === activeId)
    : -1
  const activeLetter = activeIndex >= 0 ? letters[activeIndex] : null
  const openedCount = unlocked.length
  const progress = Math.round((openedCount / letters.length) * 100)

  function openLetter(id: string) {
    const wasUnlocked = isUnlocked(id)
    const newlyUnlocked = unlock(id)
    setJustUnlocked(!wasUnlocked && newlyUnlocked)
    setDirection(1)
    setActiveId(id)
  }

  function closeLetter() {
    setActiveId(null)
    setJustUnlocked(false)
  }

  function navigateLetter(step: 1 | -1) {
    if (!activeId) return
    const next = getAdjacentLetter(letters, activeId, step)
    if (!next) return
    setJustUnlocked(unlock(next.id))
    setDirection(step)
    setActiveId(next.id)
  }

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_46%,color-mix(in_srgb,var(--color-blush)_65%,transparent)_100%)] pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_6%,rgb(255_248_241_/_0.95),transparent_42%)]"
      />
      <div className="pointer-events-none absolute inset-0 opacity-60">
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

            <div className="surface-glass min-w-56 rounded-[1.5rem] px-5 py-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="type-eyebrow text-dusty-rose-ink">
                    Letters opened
                  </p>
                  <p className="mt-1 text-xs text-plum-soft">
                    {openedCount} of {letters.length} waiting for you
                  </p>
                </div>
                <span className="font-[family-name:var(--font-display)] text-3xl text-plum">
                  {progress}%
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-blush-soft ring-1 ring-blush">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-blush via-rose to-dusty-rose"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                />
              </div>
            </div>
          </motion.div>

          <motion.header variants={fadeUp} className="mt-10 text-center sm:mt-12">
            <p className="type-eyebrow text-dusty-rose-ink">Love Letters</p>
            <h1 className="type-title mt-3 text-[clamp(2.2rem,6vw,3.8rem)] text-plum">
              Words kept just for you.
            </h1>
            <p className="type-body mx-auto mt-4 max-w-2xl text-plum-soft">
              Five sealed notes for five different days. Tap an envelope to
              break the seal — every letter you open is saved for next time.
            </p>
            <p className="type-letter mt-4 text-dusty-rose-ink">open when you need me</p>
          </motion.header>

          <motion.section variants={fadeUp} className="mt-10 sm:mt-12">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
              <h2 className="type-heading text-plum">The letter bureau</h2>
              <p className="type-eyebrow text-[9px] text-plum-muted">
                {letters.length} letters, one for each feeling
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {letters.map((letter) => (
                <LetterEnvelope
                  key={letter.id}
                  letter={letter}
                  unlocked={isUnlocked(letter.id)}
                  opened={activeId === letter.id}
                  onSelect={openLetter}
                />
              ))}
            </div>
          </motion.section>

          <motion.div
            variants={fadeUp}
            className="surface-glass mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-6 rounded-[1.5rem] px-5 py-4 text-xs text-plum-soft"
          >
            <span className="inline-flex items-center gap-2">
              <MailOpen size={14} className="text-plum" aria-hidden="true" />
              Every opened letter waits here for you
            </span>
            <span className="inline-flex items-center gap-2">
              <Lock size={14} className="text-rose-gold-ink" aria-hidden="true" />
              Sealed letters open with one tap
            </span>
            <span className="inline-flex items-center gap-2">
              <Check size={14} className="text-plum" aria-hidden="true" />
              Saved on this device
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles size={14} className="text-dusty-rose-ink" aria-hidden="true" />
              Use the arrows to read on
            </span>
          </motion.div>
        </motion.div>
      </Container>

      <LetterReadingModal
        letter={activeLetter}
        position={activeIndex + 1}
        total={letters.length}
        direction={direction}
        justUnlocked={justUnlocked}
        onClose={closeLetter}
        onPrevious={() => navigateLetter(-1)}
        onNext={() => navigateLetter(1)}
      />
    </div>
  )
}
