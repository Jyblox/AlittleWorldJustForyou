import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ChevronDown, Heart, Sparkles, Star } from 'lucide-react'
import {
  FloatingPetals,
  OrnamentalDivider,
  Starfield,
} from '@/components/decorations/BackgroundDecorations'
import { PromiseLights } from '@/components/decorations/PromiseLights'
import { ScrapbookSticker } from '@/components/decorations/ScrapbookSticker'
import { Container } from '@/components/ui/Container'
import {
  futureWishes,
  personalPromises,
  promiseClosing,
  promiseIntro,
  sharedExperiences,
} from '@/data/promiseRoom'
import { cn } from '@/lib/cn'
import { fadeUp, stagger } from '@/lib/motion'
import { nextPromiseCard } from '@/lib/promiseRoom'

interface PromiseRoomPageProps {
  onBack: () => void
}

/** A quiet room of wishes, shared plans and promises that unfold on tap. */
export function PromiseRoomPage({ onBack }: PromiseRoomPageProps) {
  const [openPromise, setOpenPromise] = useState<string | null>(null)

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_42%,color-mix(in_srgb,var(--color-blush)_60%,transparent)_100%)] pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_8%,rgb(233_168_191_/_0.22),transparent_38%)]"
      />

      <Container className="relative z-10 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div variants={fadeUp}>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/80 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20 transition-colors hover:bg-blush-soft"
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Back to Home World
            </button>
          </motion.div>

          <motion.section
            variants={fadeUp}
            className="relative mt-9 overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,#493344_0%,#6b5065_46%,#954a67_100%)] px-5 py-12 text-center shadow-lifted sm:px-10 sm:py-16"
          >
            <Starfield />
            <PromiseLights />
            <div className="pointer-events-none absolute inset-0 opacity-60">
              <FloatingPetals />
            </div>
            <div className="relative z-10">
              <p className="type-eyebrow text-[#f4cada]">{promiseIntro.eyebrow}</p>
              <h1 className="type-title mx-auto mt-3 max-w-3xl text-[clamp(2.2rem,6vw,3.8rem)] text-cream">
                {promiseIntro.title}
              </h1>
              <p className="type-body mx-auto mt-4 max-w-2xl text-blush">
                {promiseIntro.description}
              </p>
              <p className="type-letter mt-6 text-[#f6d7a7]">
                {promiseIntro.note}
              </p>
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-12">
            <div className="text-center">
              <p className="type-eyebrow text-dusty-rose-ink">future wishes</p>
              <h2 className="type-heading mt-2 text-plum">
                Things I dream of with you
              </h2>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {futureWishes.map((wish) => (
                <div
                  key={wish.id}
                  data-wish-id={wish.id}
                  className="surface-glass flex items-start gap-3 rounded-[1.25rem] p-4"
                >
                  <ScrapbookSticker
                    kind={wish.icon}
                    className="h-9 w-9 shrink-0 p-1.5"
                  />
                  <p className="type-body text-plum-soft">{wish.text}</p>
                </div>
              ))}
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-12">
            <div className="paper-surface rounded-[1.75rem] p-5 sm:p-7">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-rose-gold-ink" aria-hidden="true" />
                <p className="type-eyebrow text-dusty-rose-ink">
                  things to experience together
                </p>
              </div>
              <h2 className="type-heading mt-2 text-plum">
                Our list of little adventures
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {sharedExperiences.map((experience) => (
                  <div
                    key={experience.id}
                    data-experience-id={experience.id}
                    className="surface-glass flex gap-4 rounded-[1.25rem] p-4"
                  >
                    <span className="font-[family-name:var(--font-display)] text-3xl text-rose-gold/70">
                      {experience.number}
                    </span>
                    <div>
                      <h3 className="type-heading text-lg text-plum">
                        {experience.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-plum-soft">
                        {experience.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-12">
            <div className="text-center">
              <p className="type-eyebrow text-dusty-rose-ink">personal promises</p>
              <h2 className="type-heading mt-2 text-plum">
                The ones I make quietly, and mean
              </h2>
              <p className="type-body mx-auto mt-3 max-w-xl text-plum-soft">
                Tap a card to unfold the promise inside. Tap it again to fold it
                away.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {personalPromises.map((vow) => {
                const isOpen = openPromise === vow.id
                return (
                  <motion.button
                    key={vow.id}
                    type="button"
                    data-promise-id={vow.id}
                    data-open={isOpen}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenPromise((current) =>
                        nextPromiseCard(current, vow.id),
                      )
                    }
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="paper-surface relative flex min-h-44 w-full flex-col items-start rounded-[1.5rem] p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dusty-rose-ink"
                  >
                    <span
                      aria-hidden="true"
                      className="washi-tape absolute -top-3 left-6 h-6 w-14 rotate-[-3deg] rounded-[2px]"
                    />
                    <span className="flex w-full items-center justify-between gap-3">
                      <span className="flex items-center gap-2">
                        <Heart
                          size={15}
                          fill="currentColor"
                          className="text-dusty-rose"
                          aria-hidden="true"
                        />
                        <span className="type-heading text-lg text-plum">
                          {vow.title}
                        </span>
                      </span>
                      <motion.span
                        aria-hidden="true"
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-blush"
                      >
                        <ChevronDown size={17} />
                      </motion.span>
                    </span>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.span
                          key="content"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                          className="block w-full overflow-hidden"
                        >
                          <span className="mt-4 block h-px bg-gradient-to-r from-rose-gold/35 via-blush-deep/50 to-transparent" />
                          <span className="type-letter-body mt-4 block text-plum">
                            {vow.text}
                          </span>
                          <span className="type-letter mt-3 block text-dusty-rose-ink">
                            {vow.signature}
                          </span>
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {!isOpen && (
                      <span className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-plum-muted">
                        <Sparkles size={12} aria-hidden="true" />
                        tap to unfold this promise
                      </span>
                    )}
                  </motion.button>
                )
              })}
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-14">
            <div
              className={cn(
                'relative overflow-hidden rounded-[2rem] p-8 text-center shadow-soft ring-1 ring-white/80 sm:p-12',
                'bg-[linear-gradient(155deg,var(--color-paper)_0%,var(--color-cream)_55%,var(--color-blush)_100%)]',
              )}
            >
              <ScrapbookSticker
                kind="heart"
                className="mx-auto h-14 w-14 rotate-[-6deg]"
              />
              <p className="type-eyebrow mt-5 text-dusty-rose-ink">
                {promiseClosing.eyebrow}
              </p>
              <OrnamentalDivider className="mx-auto my-5 max-w-xs" />
              <p className="type-title mx-auto max-w-3xl text-plum">
                {promiseClosing.message}
              </p>
              <p className="type-letter mt-6 text-dusty-rose-ink">
                {promiseClosing.signature}
              </p>
            </div>
          </motion.section>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed text-plum-muted"
          >
            Every wish, adventure and promise here can be rewritten in the
            Promise Room data file — no need to touch this room itself.
          </motion.p>
        </motion.div>
      </Container>
    </div>
  )
}
