import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Starfield } from '@/components/decorations/BackgroundDecorations'
import { surpriseContent } from '@/data/surprise'
import { dreamEase } from '@/lib/motion'
import { GlowingHeart } from './GlowingHeart'

/** A short, skippable cinematic shown when the final door first opens. */
export function SurpriseCinematic({ onEnter }: { onEnter: () => void }) {
  const content = surpriseContent.cinematic

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: dreamEase }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#6b5065_0%,#3a2a3e_46%,#1f1626_100%)] px-5 py-10 text-center"
      role="dialog"
      aria-modal="true"
      aria-label="Opening the final surprise"
    >
      <Starfield />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose/20 blur-3xl"
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7, ease: dreamEase }}
          className="type-eyebrow text-[#f4cada]"
        >
          {content.eyebrow}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.5, rotate: -12 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.5, duration: 1.1, ease: dreamEase }}
          className="mt-7"
        >
          <GlowingHeart size={116} />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 1.15, duration: 0.9, ease: dreamEase }}
          className="type-title mt-8 text-[clamp(2rem,7vw,3.4rem)] text-cream"
        >
          {surpriseContent.unlocked.title}
        </motion.h2>

        <div className="mt-6 space-y-2">
          {content.lines.map((line, index) => (
            <motion.p
              key={line}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8 + index * 0.42, duration: 0.7, ease: dreamEase }}
              className="type-body text-sm text-blush sm:text-base"
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.1, duration: 0.6, ease: dreamEase }}
          whileTap={{ scale: 0.96 }}
          onClick={onEnter}
          className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-cream px-6 text-sm font-semibold text-plum shadow-lifted"
        >
          {content.button}
          <ArrowRight size={16} aria-hidden="true" />
        </motion.button>
      </div>
    </motion.div>
  )
}
