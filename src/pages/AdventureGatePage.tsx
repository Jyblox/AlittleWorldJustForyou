import { motion } from 'framer-motion'
import { Compass, Heart, KeyRound, Sparkles, Wand2 } from 'lucide-react'
import { WelcomeFloralScene } from '@/components/decorations/FloralArtwork'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { fadeUp, stagger } from '@/lib/motion'

interface Props {
  onCreate: () => void
  onEnterCode: () => void
  onPlayDefault: () => void
}

const PARTICLES = [
  { left: '12%', top: '18%', size: 3, delay: 0, duration: 4.4 },
  { left: '84%', top: '20%', size: 2, delay: 0.8, duration: 5.2 },
  { left: '72%', top: '36%', size: 4, delay: 1.4, duration: 4.8 },
  { left: '24%', top: '52%', size: 2, delay: 0.5, duration: 5.8 },
  { left: '88%', top: '60%', size: 3, delay: 1.1, duration: 4.5 },
  { left: '10%', top: '72%', size: 3, delay: 2.1, duration: 5.3 },
]

export function AdventureGatePage({ onCreate, onEnterCode, onPlayDefault }: Props) {
  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[linear-gradient(165deg,var(--color-blush)_0%,var(--color-cream)_48%,var(--color-blush-soft)_100%)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgb(255_248_241_/_0.95)_0%,rgb(255_248_241_/_0)_62%)]"
      />
      <WelcomeFloralScene className="pointer-events-none absolute inset-0 mx-auto h-full w-full max-w-5xl opacity-90" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {PARTICLES.map((p, i) => (
          <motion.span
            key={i}
            className="glow-dot absolute rounded-full bg-rose-gold/70"
            style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
            animate={{ y: [0, -12, 0], opacity: [0.25, 0.85, 0.25] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>

      <Container className="relative z-10 flex flex-1 items-center justify-center py-10 sm:py-14">
        <motion.div variants={stagger} initial="hidden" animate="visible" className="mx-auto w-full max-w-2xl text-center">
          <motion.p variants={fadeUp} className="type-eyebrow text-dusty-rose-ink">
            a little world, just for you
          </motion.p>
          <motion.h1 variants={fadeUp} className="type-display mt-5 text-[clamp(2.6rem,10vw,5.2rem)] text-plum">
            A Little World
            <span className="text-gradient block italic">Made for You</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="type-body mx-auto mt-6 max-w-xl text-plum-soft sm:text-lg">
            Create a personalized adventure, unlock one with an invitation code, or step into the
            default world and start exploring.
          </motion.p>

          <motion.div variants={fadeUp} className="mx-auto mt-10 grid max-w-md gap-3">
            <Button size="lg" fullWidth onClick={onCreate} icon={<Wand2 size={18} />} className="justify-center">
              Create a personalized adventure
            </Button>
            <Button size="lg" fullWidth variant="secondary" onClick={onEnterCode} icon={<KeyRound size={18} />} className="justify-center">
              I have an adventure code
            </Button>
            <Button size="lg" fullWidth variant="ghost" onClick={onPlayDefault} icon={<Compass size={18} />} className="justify-center">
              Play the default adventure
            </Button>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-8 flex items-center justify-center gap-4 text-xs text-plum-soft/80">
            <span className="inline-flex items-center gap-1.5"><Heart size={12} className="text-dusty-rose-ink" fill="currentColor" aria-hidden="true" />made with care</span>
            <span className="inline-flex items-center gap-1.5"><Sparkles size={12} className="text-dusty-rose-ink" aria-hidden="true" />your story, your world</span>
          </motion.div>
        </motion.div>
      </Container>
    </div>
  )
}
