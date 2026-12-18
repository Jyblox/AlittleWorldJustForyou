import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gift,
  Heart,
  Images,
  Lock,
  Mail,
  Sparkles,
  Star,
} from 'lucide-react'
import {
  FloatingPetals,
  OrnamentalDivider,
  Starfield,
} from '@/components/decorations/BackgroundDecorations'
import { GlowingHeart } from '@/components/surprise/GlowingHeart'
import { SurpriseCinematic } from '@/components/surprise/SurpriseCinematic'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { surpriseContent } from '@/data/surprise'
import {
  useAdventureState,
  useProgressSummary,
} from '@/hooks/useAdventureState'
import { playChime } from '@/lib/audio'
import { dreamEase, fadeUp, stagger } from '@/lib/motion'
import { surpriseRequirements } from '@/lib/storage'

interface SurprisePageProps {
  onBack: () => void
  onNavigateHome: () => void
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/80 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20 transition-colors hover:bg-blush-soft"
    >
      <ArrowLeft size={17} aria-hidden="true" />
      Back to Home World
    </button>
  )
}

/** Locked checklist shown before every configured condition is met. */
function LockedDoor({ onNavigateHome }: { onNavigateHome: () => void }) {
  const state = useAdventureState()
  const progress = useProgressSummary()
  const requirements = surpriseRequirements(state)
  const content = surpriseContent.locked

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible">
      <motion.div variants={fadeUp}>
        <Starfield />
      </motion.div>
      <motion.section
        variants={fadeUp}
        className="relative mt-9 overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,#493344_0%,#6b5065_48%,#954a67_100%)] px-5 py-12 text-center shadow-lifted sm:px-10 sm:py-16"
      >
        <Starfield />
        <div className="pointer-events-none absolute inset-0 opacity-55">
          <FloatingPetals />
        </div>
        <div className="relative z-10">
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, -7, 0], rotate: [0, 3, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-cream/15 text-cream ring-1 ring-cream/30"
          >
            <Lock size={32} />
          </motion.span>
          <p className="type-eyebrow mt-6 text-[#f4cada]">{content.eyebrow}</p>
          <h1 className="type-title mx-auto mt-3 max-w-3xl text-[clamp(2.2rem,6vw,3.7rem)] text-cream">
            {content.title}
          </h1>
          <p className="type-body mx-auto mt-4 max-w-2xl text-blush">
            {content.message}
          </p>
          <p className="type-letter mt-5 text-[#f6d7a7]">{content.signature}</p>
        </div>
      </motion.section>

      <motion.section
        variants={fadeUp}
        className="surface-glass mx-auto mt-8 max-w-2xl rounded-[1.6rem] p-5 sm:p-7"
      >
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="type-eyebrow text-dusty-rose-ink">{content.checklistTitle}</p>
            <p className="mt-1 text-xs text-plum-soft">
              You have found {progress.percent}% of our little world.
            </p>
          </div>
          <span className="font-[family-name:var(--font-display)] text-3xl text-plum">
            {progress.percent}%
          </span>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-blush-soft">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress.percent}%` }}
            transition={{ duration: 0.8, ease: dreamEase }}
            className="h-full rounded-full bg-gradient-to-r from-rose to-dusty-rose"
          />
        </div>
        <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {requirements.map((requirement) => (
            <li
              key={requirement.id}
              className={`flex items-start gap-3 rounded-2xl px-3 py-3 text-sm ring-1 ${
                requirement.met
                  ? 'bg-blush-soft/70 text-plum ring-blush'
                  : 'bg-cream/70 text-plum-soft ring-rose-gold/15'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                  requirement.met ? 'bg-dusty-rose text-cream' : 'bg-blush text-plum-soft'
                }`}
              >
                {requirement.met ? (
                  <Check size={12} aria-hidden="true" />
                ) : (
                  <Lock size={10} aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block leading-snug">{requirement.label}</span>
                <span className="mt-0.5 block text-[11px] text-plum-muted">
                  {requirement.detail}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <Button
          variant="secondary"
          size="sm"
          className="mt-6"
          onClick={onNavigateHome}
        >
          Keep exploring
        </Button>
      </motion.section>
    </motion.div>
  )
}

/** The photograph frame works with a real image later, without a broken asset now. */
function PhotographFrame() {
  const photo = surpriseContent.photo
  return (
    <figure className="paper-surface mx-auto w-full max-w-md -rotate-1 p-3 pb-6 shadow-lifted sm:p-4 sm:pb-7">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[linear-gradient(145deg,var(--color-blush-soft),var(--color-blush))] ring-1 ring-rose-gold/20">
        {photo.src ? (
          <img
            src={photo.src}
            alt={photo.caption}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 text-center">
            <Images size={34} className="text-dusty-rose-ink" aria-hidden="true" />
            <span className="font-[family-name:var(--font-display)] text-xl text-plum">
              {photo.caption}
            </span>
            <span className="text-[11px] leading-relaxed text-plum-soft">
              {photo.placeholder}
            </span>
          </div>
        )}
      </div>
      <figcaption className="type-letter mt-4 text-center text-sm text-plum">
        {photo.caption}
      </figcaption>
    </figure>
  )
}

function FinalLetter({ onFinish }: { onFinish: () => void }) {
  const letter = surpriseContent.letter
  return (
    <motion.section
      initial={{ opacity: 0, y: 22, rotateX: -4 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.7, ease: dreamEase }}
      className="paper-surface mx-auto mt-8 max-w-2xl px-5 py-8 sm:px-9 sm:py-10"
    >
      <div className="text-center">
        <Mail size={22} className="mx-auto text-dusty-rose-ink" aria-hidden="true" />
        <OrnamentalDivider className="my-5" />
        <h2 className="type-heading text-plum">{letter.title}</h2>
      </div>
      <div className="mt-6 space-y-4 text-sm leading-7 text-plum-soft sm:text-base">
        {letter.paragraphs.map((paragraph, index) => (
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + index * 0.12, duration: 0.5 }}
            className={index === 0 ? 'type-letter text-plum' : undefined}
          >
            {paragraph}
          </motion.p>
        ))}
      </div>
      <p className="type-letter mt-7 text-right text-dusty-rose-ink">
        {letter.signature}
      </p>
      <div className="mt-8 text-center">
        <Button
          variant="primary"
          size="sm"
          icon={<ArrowRight size={15} />}
          onClick={onFinish}
        >
          See our ending
        </Button>
      </div>
    </motion.section>
  )
}

function EndingScreen({
  onStay,
  onNavigateHome,
}: {
  onStay: () => void
  onNavigateHome: () => void
}) {
  const ending = surpriseContent.ending
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: dreamEase }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_50%_35%,#6b5065_0%,#3a2a3e_48%,#1f1626_100%)] px-5 py-12 text-center"
      role="dialog"
      aria-modal="true"
      aria-label="Our ending"
    >
      <Starfield />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50">
        <FloatingPetals />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.8, ease: dreamEase }}
        className="relative z-10 w-full max-w-2xl"
      >
        <GlowingHeart size={92} className="mx-auto" />
        <p className="type-eyebrow mt-8 text-[#f4cada]">{ending.eyebrow}</p>
        <h2 className="type-title mt-3 text-[clamp(2rem,6vw,3.3rem)] text-cream">
          {ending.title}
        </h2>
        <div className="mt-6 space-y-2">
          {ending.lines.map((line, index) => (
            <motion.p
              key={line}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 + index * 0.3, duration: 0.6 }}
              className="type-body text-sm text-blush sm:text-base"
            >
              {line}
            </motion.p>
          ))}
        </div>
        <p className="type-letter mt-7 flex items-center justify-center gap-2 text-[#f6d7a7]">
          <Heart size={15} fill="currentColor" aria-hidden="true" />
          {ending.keepsake}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="sm" onClick={onNavigateHome}>
            {ending.button}
          </Button>
          <Button variant="quiet" size="sm" onClick={onStay}>
            Stay a little longer
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/** The final door: locked by configurable progress, then revealed cinematically. */
export function SurprisePage({ onBack, onNavigateHome }: SurprisePageProps) {
  const unlocked = useAdventureState().progress.surpriseUnlocked
  const [entered, setEntered] = useState(false)
  const [letterOpen, setLetterOpen] = useState(false)
  const [endingOpen, setEndingOpen] = useState(false)

  useEffect(() => {
    if (!unlocked || entered) return
    playChime('unlock')
  }, [unlocked, entered])

  return (
    <div className="relative min-h-[100svh] overflow-hidden pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_45%,color-mix(in_srgb,var(--color-blush)_75%,transparent)_100%)]"
      />

      <Container className="relative z-10 pt-7 sm:pt-10">
        <BackButton onClick={onBack} />
        {unlocked ? (
          <motion.div variants={stagger} initial="hidden" animate="visible">
            <motion.section
              variants={fadeUp}
              className="relative mt-9 overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,#493344_0%,#6b5065_48%,#954a67_100%)] px-5 py-12 text-center shadow-lifted sm:px-10 sm:py-16"
            >
              <Starfield />
              <div className="pointer-events-none absolute inset-0 opacity-50">
                <FloatingPetals />
              </div>
              <div className="relative z-10">
                <GlowingHeart size={82} className="mx-auto" />
                <p className="type-eyebrow mt-7 text-[#f4cada]">
                  {surpriseContent.unlocked.eyebrow}
                </p>
                <h1 className="type-title mx-auto mt-3 max-w-3xl text-[clamp(2.2rem,6vw,3.7rem)] text-cream">
                  {surpriseContent.unlocked.title}
                </h1>
                <p className="type-body mx-auto mt-4 max-w-2xl text-blush">
                  {surpriseContent.unlocked.message}
                </p>
              </div>
            </motion.section>

            <motion.section
              variants={fadeUp}
              className="paper-surface mx-auto mt-8 max-w-2xl px-5 py-8 text-center sm:px-9"
            >
              <Gift size={22} className="mx-auto text-dusty-rose-ink" aria-hidden="true" />
              <p className="type-eyebrow mt-4 text-dusty-rose-ink">
                {surpriseContent.unlocked.dedication.eyebrow}
              </p>
              <div className="mt-5 space-y-4 text-left text-sm leading-7 text-plum-soft sm:text-base">
                {surpriseContent.unlocked.dedication.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="type-letter mt-6 text-right text-dusty-rose-ink">
                {surpriseContent.unlocked.dedication.signature}
              </p>
            </motion.section>

            <motion.div variants={fadeUp} className="mt-10">
              <PhotographFrame />
            </motion.div>

            <motion.section variants={fadeUp} className="mx-auto mt-10 max-w-2xl text-center">
              {!letterOpen ? (
                <Button
                  variant="primary"
                  size="md"
                  icon={<Mail size={17} />}
                  onClick={() => {
                    setLetterOpen(true)
                    playChime('complete')
                  }}
                >
                  {surpriseContent.letter.button}
                </Button>
              ) : (
                <FinalLetter
                  onFinish={() => {
                    setEndingOpen(true)
                    playChime('complete')
                  }}
                />
              )}
            </motion.section>

            <motion.p
              variants={fadeUp}
              className="mt-10 flex items-center justify-center gap-2 text-[11px] text-plum-muted"
            >
              <Star size={12} aria-hidden="true" />
              Made with all the little things we kept.
            </motion.p>
          </motion.div>
        ) : (
          <LockedDoor onNavigateHome={onNavigateHome} />
        )}
      </Container>

      <AnimatePresence>
        {unlocked && !entered && (
          <SurpriseCinematic
            key="cinematic"
            onEnter={() => {
              setEntered(true)
              playChime('complete')
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {unlocked && entered && endingOpen && (
          <EndingScreen
            key="ending"
            onStay={() => setEndingOpen(false)}
            onNavigateHome={onNavigateHome}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {unlocked && entered && !endingOpen && (
          <motion.div
            key="surprise-sparkle"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed right-5 bottom-24 z-30 text-dusty-rose-ink"
          >
            <Sparkles size={18} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
