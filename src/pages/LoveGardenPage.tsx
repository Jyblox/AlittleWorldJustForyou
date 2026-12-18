import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, Lock, Sparkles } from 'lucide-react'
import { FloatingPetals } from '@/components/decorations/BackgroundDecorations'
import { LoveGardenPathway } from '@/components/decorations/LoveGardenPathway'
import { Container } from '@/components/ui/Container'
import { FlowerNoteCard } from '@/components/ui/FlowerNoteCard'
import { FlowerSpot } from '@/components/ui/FlowerSpot'
import { flowers, type Flower } from '@/data/flowers'
import { useFlowerCollection } from '@/hooks/useFlowerCollection'
import { fadeUp, stagger } from '@/lib/motion'

interface LoveGardenPageProps {
  onBack: () => void
}

export function LoveGardenPage({ onBack }: LoveGardenPageProps) {
  const { unlocked, unlock, isUnlocked } = useFlowerCollection()
  const [selected, setSelected] = useState<Flower | null>(null)
  const [isNoteOpen, setIsNoteOpen] = useState(false)
  const [justUnlocked, setJustUnlocked] = useState(false)

  const collected = unlocked.length
  const progress = Math.round((collected / flowers.length) * 100)

  function handleSelect(flower: Flower) {
    const wasLocked = !isUnlocked(flower.id)
    const newlyUnlocked = unlock(flower.id)
    setJustUnlocked(wasLocked && newlyUnlocked)
    setSelected(flower)
    setIsNoteOpen(true)
  }

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_48%,color-mix(in_srgb,var(--color-blush)_70%,transparent)_100%)] pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgb(255_248_241_/_0.98)_0%,rgb(255_248_241_/_0)_65%)]"
      />

      <Container className="relative z-10 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div variants={fadeUp} className="flex flex-wrap items-start justify-between gap-4">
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
                    Flower collection
                  </p>
                  <p className="mt-1 text-xs text-plum-soft">
                    {collected} of {flowers.length} in bloom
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

          <motion.header variants={fadeUp} className="mt-10 text-center">
            <p className="type-eyebrow text-dusty-rose-ink">Love Garden</p>
            <h1 className="type-title mt-2 text-[clamp(2.2rem,6vw,3.6rem)] text-plum">
              A garden growing just for us.
            </h1>
            <p className="type-body mx-auto mt-4 max-w-xl text-plum-soft">
              Follow the little path and tap a flower. Each one is holding a
              note written only for you.
            </p>
          </motion.header>

          <motion.section variants={fadeUp} className="relative mt-8 sm:mt-10">
            <div className="relative rounded-[2.25rem] bg-cream/35 p-3 ring-1 ring-white/70 sm:h-[820px] sm:p-0">
              <LoveGardenPathway className="absolute inset-0 hidden opacity-90 sm:block" />
              <span
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-1/2 w-px bg-[linear-gradient(180deg,transparent,rgb(199_125_152_/_0.5)_10%,rgb(184_139_118_/_0.4)_90%,transparent)] sm:hidden"
              />
              <FloatingPetals />

              <div className="relative z-10 grid grid-cols-3 gap-2 sm:block sm:h-full">
                {flowers.map((flower) => (
                  <FlowerSpot
                    key={flower.id}
                    flower={flower}
                    unlocked={isUnlocked(flower.id)}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
            </div>
          </motion.section>

          <motion.div
            variants={fadeUp}
            className="surface-glass mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-6 rounded-[1.5rem] px-5 py-4 text-xs text-plum-soft"
          >
            <span className="inline-flex items-center gap-2">
              <Check size={14} className="text-plum" aria-hidden="true" />
              Open flowers hold their own message
            </span>
            <span className="inline-flex items-center gap-2">
              <Lock size={14} className="text-rose-gold-ink" aria-hidden="true" />
              Locked flowers bloom on your first tap
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles size={14} className="text-dusty-rose-ink" aria-hidden="true" />
              Your collection is saved on this device
            </span>
          </motion.div>
        </motion.div>
      </Container>

      <FlowerNoteCard
        flower={selected}
        open={isNoteOpen}
        justUnlocked={justUnlocked}
        onClose={() => setIsNoteOpen(false)}
      />
    </div>
  )
}
