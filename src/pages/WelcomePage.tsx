import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { WelcomeFloralScene } from '@/components/decorations/FloralArtwork'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { fadeUp, stagger } from '@/lib/motion'

interface WelcomePageProps {
  isLeaving: boolean
  onStart: () => void
}

const PARTICLES = [
  { left: '14%', top: '22%', size: 3, delay: 0, duration: 4.2 },
  { left: '82%', top: '18%', size: 2, delay: 0.9, duration: 5.1 },
  { left: '68%', top: '34%', size: 4, delay: 1.6, duration: 4.8 },
  { left: '28%', top: '48%', size: 2, delay: 0.4, duration: 5.6 },
  { left: '88%', top: '56%', size: 3, delay: 1.2, duration: 4.4 },
  { left: '10%', top: '70%', size: 3, delay: 2, duration: 5.2 },
  { left: '50%', top: '82%', size: 2, delay: 0.7, duration: 4.6 },
  { left: '76%', top: '76%', size: 3, delay: 1.9, duration: 5.4 },
]

function WelcomeParticles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {PARTICLES.map((particle, index) => (
        <motion.span
          key={index}
          className="glow-dot absolute rounded-full bg-rose-gold/70"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
          }}
          animate={{ y: [0, -12, 0], opacity: [0.25, 0.85, 0.25] }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

export function WelcomePage({ isLeaving, onStart }: WelcomePageProps) {
  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[linear-gradient(165deg,var(--color-blush)_0%,var(--color-cream)_48%,var(--color-blush-soft)_100%)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgb(255_248_241_/_0.95)_0%,rgb(255_248_241_/_0)_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/2 h-96 w-[140vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgb(233_168_191_/_0.35),transparent_70%)] blur-2xl"
      />

      <WelcomeFloralScene className="pointer-events-none absolute inset-0 mx-auto h-full w-full max-w-5xl opacity-90" />
      <WelcomeParticles />

      <Container className="relative z-10 flex flex-1 items-center justify-center py-12 sm:py-16">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="relative mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          <motion.div variants={fadeUp} className="mb-6 flex items-center gap-3">
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, -5, 0], rotate: [0, 8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="text-dusty-rose-ink/70"
            >
              <Heart size={15} fill="currentColor" />
            </motion.span>
            <span className="h-px w-10 bg-rose-gold/45 sm:w-16" />
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, -4, 0], rotate: [0, -8, 0] }}
              transition={{
                duration: 4.5,
                delay: 0.7,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="text-dusty-rose-ink/60"
            >
              <Heart size={11} fill="currentColor" />
            </motion.span>
            <span className="h-px w-10 bg-rose-gold/45 sm:w-16" />
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, -5, 0], rotate: [0, 8, 0] }}
              transition={{
                duration: 4.5,
                delay: 1.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="text-dusty-rose-ink/70"
            >
              <Heart size={15} fill="currentColor" />
            </motion.span>
          </motion.div>

          <motion.p variants={fadeUp} className="type-eyebrow text-dusty-rose-ink">
            a little world, just for you
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="type-display mt-5 text-[clamp(2.9rem,11vw,5.75rem)] text-plum"
          >
            A Little World
            <span className="text-gradient block italic">Made for You</span>
          </motion.h1>

          <motion.div variants={fadeUp} className="mt-6 flex items-center gap-3">
            <span className="h-px w-12 bg-rose-gold/40 sm:w-20" />
            <Heart size={14} className="text-rose-gold-ink" fill="currentColor" aria-hidden="true" />
            <span className="h-px w-12 bg-rose-gold/40 sm:w-20" />
          </motion.div>

          <motion.p
            variants={fadeUp}
            className="type-body mt-7 max-w-xl text-plum-soft sm:text-lg"
          >
            Some places are made of moments. This one is made for you — soft,
            warm and waiting to be explored together.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-10 w-full max-w-sm px-1">
            <Button
              size="lg"
              fullWidth
              disabled={isLeaving}
              onClick={onStart}
              className="tracking-[0.16em] text-sm font-semibold uppercase sm:text-base"
              icon={<Heart size={17} fill="currentColor" />}
              iconPosition="right"
              animate={
                isLeaving
                  ? { scale: [1, 0.94, 1.07], y: [0, 3, -5] }
                  : { scale: 1, y: 0 }
              }
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              Start our adventure
            </Button>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-5 text-xs text-plum-soft/80">
            no rush — we&apos;ll go at your pace
          </motion.p>
        </motion.div>
      </Container>
    </div>
  )
}
