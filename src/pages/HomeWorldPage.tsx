import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Heart,
  Images,
  Mail,
  Sparkles,
  Star,
} from 'lucide-react'
import { GardenBackdrop } from '@/components/decorations/GardenBackdrop'
import { OrnamentalDivider } from '@/components/decorations/BackgroundDecorations'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { DestinationCard } from '@/components/ui/DestinationCard'
import {
  destinations,
  destinationById,
} from '@/data/destinations'
import { useAdventureState, useProgressSummary } from '@/hooks/useAdventureState'
import { cn } from '@/lib/cn'
import { fadeUp, stagger } from '@/lib/motion'
import type { DestinationId } from '@/lib/routes'

interface HomeWorldPageProps {
  onNavigate: (id: DestinationId) => void
  onReplay?: () => void
}

function greetingForNow() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const recentItems: Array<{ id: DestinationId; label: string; icon: typeof Mail }> = [
  { id: 'letters', label: 'A letter for a cloudy day', icon: Mail },
  { id: 'promise', label: 'The promise journal', icon: Heart },
  { id: 'games', label: 'Midnight garden path', icon: Sparkles },
]

export function HomeWorldPage({ onNavigate, onReplay }: HomeWorldPageProps) {
  const greeting = greetingForNow()
  const adventureState = useAdventureState()
  const visited = adventureState.progress.visited
  const progress = useProgressSummary()

  return (
    <div className="relative min-h-[100svh] overflow-hidden pb-32">
      <GardenBackdrop className="absolute inset-0 opacity-90" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-cream)_55%,transparent)_0%,color-mix(in_srgb,var(--color-cream)_10%,transparent)_42%,color-mix(in_srgb,var(--color-cream)_75%,transparent)_100%)]"
      />

      <Container className="relative z-10 pt-8 sm:pt-12">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          <motion.header
            variants={fadeUp}
            className="flex flex-wrap items-start justify-between gap-4"
          >
            <div>
              <p className="type-eyebrow text-dusty-rose-ink">Home World</p>
              <h1 className="type-title mt-2 text-[clamp(2.2rem,6vw,3.6rem)] text-plum">
                {greeting}, my love.
              </h1>
              <p className="type-body mt-3 max-w-xl text-sm text-plum-soft sm:text-base">
                Our little world is waiting. Follow the path and see where it
                takes us today.
              </p>
            </div>
            {onReplay && (
              <Button variant="quiet" size="sm" onClick={onReplay}>
                Replay welcome
              </Button>
            )}
          </motion.header>

          <motion.div
            variants={fadeUp}
            className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]"
          >
            <div className="surface-glass rounded-[1.75rem] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="type-eyebrow text-dusty-rose-ink">
                    Adventure progress
                  </p>
                  <p className="mt-1 text-sm text-plum-soft">
                    {progress.places.done} of {destinations.length} places
                    discovered
                  </p>
                </div>
                <span className="font-[family-name:var(--font-display)] text-3xl text-plum">
                  {progress.percent}%
                </span>
              </div>

              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-blush-soft ring-1 ring-blush">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-rose via-dusty-rose to-rose-gold"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.percent}%` }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {destinations.map((destination) => (
                  <span
                    key={destination.id}
                    title={destination.title}
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-[10px] ring-1',
                      visited.includes(destination.id)
                        ? 'bg-plum text-cream ring-plum'
                        : 'bg-cream/70 text-plum-soft ring-rose-gold/30',
                    )}
                  >
                    {destination.index}
                  </span>
                ))}
              </div>
            </div>

            <div className="surface-blush rounded-[1.75rem] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-dusty-rose-ink" aria-hidden="true" />
                <p className="type-eyebrow text-dusty-rose-ink">Message of the day</p>
              </div>
              <p className="type-letter mt-4">
                Even ordinary days become lovely when we notice them together.
              </p>
              <OrnamentalDivider className="mt-4" />
              <p className="mt-3 text-xs text-plum-soft">tucked here just for you</p>
            </div>
          </motion.div>

          <motion.section variants={fadeUp} className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="type-eyebrow text-dusty-rose-ink">The garden path</p>
                <h2 className="type-title mt-2 text-plum">Choose where to wander</h2>
              </div>
              <p className="text-xs text-plum-soft sm:text-sm">
                Every door leads somewhere made for us.
              </p>
            </div>

            <div className="relative mt-6 flex flex-col gap-4 sm:block sm:h-[660px]">
              <span
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-1/2 w-px bg-[linear-gradient(180deg,transparent,rgb(199_125_152_/_0.55)_12%,rgb(184_139_118_/_0.45)_88%,transparent)] sm:hidden"
              />
              {destinations.map((destination) => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  onSelect={onNavigate}
                  locked={destination.id === 'surprise' && !adventureState.progress.surpriseUnlocked}
                />
              ))}
            </div>
          </motion.section>

          <motion.section
            variants={fadeUp}
            className="mt-10 grid gap-4 lg:grid-cols-2"
          >
            <div className="surface-glass overflow-hidden rounded-[1.75rem]">
              <div className="relative h-32 overflow-hidden bg-[linear-gradient(120deg,var(--color-blush),var(--color-cream)_55%,var(--color-rose-gold-soft))]">
                <div className="absolute -top-8 left-1/2 h-40 w-40 rounded-full bg-cream/60 blur-2xl" />
                <Images
                  size={44}
                  strokeWidth={1.2}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-plum/35"
                  aria-hidden="true"
                />
              </div>
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Star size={15} className="text-rose-gold-ink" aria-hidden="true" />
                  <p className="type-eyebrow text-dusty-rose-ink">Featured memory</p>
                </div>
                <h3 className="type-heading mt-3 text-plum">The rainy evening</h3>
                <p className="mt-2 text-sm leading-relaxed text-plum-soft">
                  One umbrella, two soaked shoes and the longest walk home we
                  have ever taken.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('memories')}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-dusty-rose-ink hover:bg-blush-soft"
                >
                  Open our memories
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="surface-glass rounded-[1.75rem] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-dusty-rose-ink" aria-hidden="true" />
                <p className="type-eyebrow text-dusty-rose-ink">Recently unlocked</p>
              </div>
              <ul className="mt-4 divide-y divide-rose-gold/15">
                {recentItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate(item.id)}
                        className="flex min-h-14 w-full items-center gap-3 rounded-xl px-1 text-left transition-colors hover:bg-blush-soft"
                      >
                        <span
                          className={cn(
                            'flex h-9 w-9 items-center justify-center rounded-xl ring-1',
                            destinationById[item.id].accent,
                          )}
                        >
                          <Icon size={16} aria-hidden="true" />
                        </span>
                        <span className="flex-1 text-sm text-plum">{item.label}</span>
                        <ArrowUpRight size={15} className="text-plum-soft" aria-hidden="true" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </motion.section>
        </motion.div>
      </Container>
    </div>
  )
}
