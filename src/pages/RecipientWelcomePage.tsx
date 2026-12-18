import { motion } from 'framer-motion'
import { Heart, Sparkles } from 'lucide-react'
import { WelcomeFloralScene } from '@/components/decorations/FloralArtwork'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { fadeUp, stagger } from '@/lib/motion'
import type { AdventureContent } from '@/lib/adventure'

interface Props {
  adventure: AdventureContent
  onStart: () => void
}

export function RecipientWelcomePage({ adventure, onStart }: Props) {
  const name = adventure.people.recipientName || 'My Love'
  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[linear-gradient(165deg,var(--color-blush)_0%,var(--color-cream)_48%,var(--color-blush-soft)_100%)]">
      <WelcomeFloralScene className="pointer-events-none absolute inset-0 mx-auto h-full w-full max-w-5xl opacity-90" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgb(255_248_241_/_0.95)_0%,rgb(255_248_241_/_0)_62%)]" />
      <Container className="relative z-10 flex flex-1 items-center justify-center py-12">
        <motion.div variants={stagger} initial="hidden" animate="visible" className="mx-auto max-w-2xl text-center">
          <motion.p variants={fadeUp} className="type-eyebrow text-dusty-rose-ink">
            an adventure made for you
          </motion.p>
          <motion.h1 variants={fadeUp} className="type-display mt-5 text-[clamp(2.6rem,10vw,5rem)] text-plum">
            Welcome, <span className="text-gradient italic">{name}!</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="type-body mx-auto mt-6 max-w-xl text-plum-soft sm:text-lg">
            {adventure.meta.welcomeMessage}
          </motion.p>
          <motion.div variants={fadeUp} className="mx-auto mt-5 max-w-md rounded-2xl bg-cream/75 px-5 py-4 ring-1 ring-rose-gold/20">
            <p className="text-xs text-plum-muted">A little world from</p>
            <p className="type-letter mt-1 text-2xl text-dusty-rose-ink">{adventure.people.creatorName || 'someone who loves you'}</p>
          </motion.div>
          <motion.div variants={fadeUp} className="mx-auto mt-10 max-w-sm">
            <Button size="lg" fullWidth onClick={onStart} icon={<Heart size={17} fill="currentColor" />} iconPosition="right" className="justify-center">
              Enter our little world
            </Button>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-plum-soft/80">
              <Sparkles size={12} aria-hidden="true" /> your adventure is ready
            </p>
          </motion.div>
        </motion.div>
      </Container>
    </div>
  )
}
