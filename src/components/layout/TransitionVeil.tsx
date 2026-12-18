import { AnimatePresence, motion } from 'framer-motion'
import { PetalLoader } from '@/components/ui/Loading'
import { dreamEase } from '@/lib/motion'

interface TransitionVeilProps {
  active: boolean
}

/** A soft bloom that covers the screen while the world is prepared. */
export function TransitionVeil({ active }: TransitionVeilProps) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: dreamEase }}
        >
          <motion.div
            aria-hidden="true"
            className="absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,var(--color-cream)_0%,var(--color-blush)_45%,rgb(233_168_191_/_0)_72%)]"
            initial={{ scale: 0, opacity: 0.4 }}
            animate={{ scale: 34, opacity: 1 }}
            transition={{ duration: 0.85, ease: dreamEase }}
          />
          <motion.div
            className="relative z-10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.45, ease: dreamEase }}
          >
            <PetalLoader label="Opening your world" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
