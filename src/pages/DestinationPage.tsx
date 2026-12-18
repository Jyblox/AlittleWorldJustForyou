import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Check, Sparkles } from 'lucide-react'
import { OrnamentalDivider } from '@/components/decorations/BackgroundDecorations'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { destinations, type Destination } from '@/data/destinations'
import { cn } from '@/lib/cn'
import { fadeUp, stagger } from '@/lib/motion'
import type { DestinationId } from '@/lib/routes'

interface DestinationPageProps {
  destination: Destination
  onBack: () => void
  onNavigate: (id: DestinationId) => void
}

export function DestinationPage({
  destination,
  onBack,
  onNavigate,
}: DestinationPageProps) {
  const Icon = destination.icon
  const currentIndex = destinations.findIndex((item) => item.id === destination.id)
  const next = destinations[(currentIndex + 1) % destinations.length]

  return (
    <div className="relative min-h-[100svh] overflow-hidden pb-32">
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-[55vh] bg-gradient-to-b opacity-90',
          destination.gradient,
        )}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cream/70 blur-3xl"
      />

      <Container className="relative z-10 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/75 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20 transition-colors hover:bg-blush-soft"
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Back
            </button>
            <span className="type-eyebrow text-dusty-rose-ink">
              {destination.index} / {String(destinations.length).padStart(2, '0')}
            </span>
          </motion.div>

          <motion.header variants={fadeUp} className="mt-10 text-center">
            <span
              className={cn(
                'mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] ring-1 shadow-soft',
                destination.accent,
              )}
            >
              <Icon size={34} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <p className="type-eyebrow mt-6 text-dusty-rose-ink">{destination.tagline}</p>
            <h1 className="type-title mt-3 text-[clamp(2.2rem,6vw,3.6rem)] text-plum">
              {destination.title}
            </h1>
            <p className="type-body mx-auto mt-5 max-w-xl text-plum-soft">
              {destination.description}
            </p>
          </motion.header>

          <motion.div variants={fadeUp} className="mx-auto mt-9 max-w-md text-center">
            <OrnamentalDivider />
            <p className="type-letter mt-4">{destination.note}</p>
          </motion.div>

          <motion.section
            variants={stagger}
            className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3"
          >
            {destination.highlights.map((highlight) => {
              const HighlightIcon = highlight.icon
              return (
                <motion.article
                  key={highlight.title}
                  variants={fadeUp}
                  className="surface-glass rounded-[1.6rem] p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush-soft text-dusty-rose-ink ring-1 ring-blush">
                    <HighlightIcon size={18} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <h2 className="type-heading mt-4 text-lg text-plum">
                    {highlight.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-plum-soft">
                    {highlight.text}
                  </p>
                </motion.article>
              )
            })}
          </motion.section>

          <motion.div
            variants={fadeUp}
            className="surface-blush mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-between gap-4 rounded-[1.6rem] p-5 sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream/80 text-dusty-rose-ink ring-1 ring-blush">
                {destination.discovered ? (
                  <Check size={18} aria-hidden="true" />
                ) : (
                  <Sparkles size={18} aria-hidden="true" />
                )}
              </span>
              <div>
                <p className="text-sm font-medium text-plum">
                  {destination.discovered ? 'Visited before' : 'Newly discovered'}
                </p>
                <p className="text-xs text-plum-soft">Sample content for this place</p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigate(next.id)}
              icon={<ArrowUpRight size={16} />}
              iconPosition="right"
            >
              Wander to {next.shortLabel}
            </Button>
          </motion.div>
        </motion.div>
      </Container>
    </div>
  )
}
