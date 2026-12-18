import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { FlowerIllustration } from '@/components/decorations/FlowerIllustration'
import { OrnamentalDivider } from '@/components/decorations/BackgroundDecorations'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import type { Flower } from '@/data/flowers'
import { fadeUp } from '@/lib/motion'

interface FlowerNoteCardProps {
  flower: Flower | null
  open: boolean
  justUnlocked: boolean
  onClose: () => void
}

/** Handwritten-style note shown when a flower is opened. */
export function FlowerNoteCard({
  flower,
  open,
  justUnlocked,
  onClose,
}: FlowerNoteCardProps) {
  if (!flower) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={flower.name}
      note
      className="max-w-md"
      footer={
        <Button variant="quiet" onClick={onClose} className="w-full">
          Keep this note
        </Button>
      }
    >
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,#fffdf8_0%,#fff6ed_55%,#f9e4e8_100%)] p-6 text-center shadow-soft ring-1 ring-[#efe0d6] sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-10 h-40 w-40 rounded-full bg-blush/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-[#e8efe6]/70 blur-3xl"
        />

        <div className="relative">
          <p className="type-eyebrow text-dusty-rose-ink">
            a note from the garden
          </p>
          <h2 className="type-title mt-2 text-plum">{flower.name}</h2>

          {justUnlocked && (
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.4 }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-plum px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-cream uppercase"
            >
              <Sparkles size={11} aria-hidden="true" />
              newly unlocked
            </motion.span>
          )}

          <div className="mx-auto mt-5 h-28 w-28 sm:h-32 sm:w-32">
            <FlowerIllustration kind={flower.kind} />
          </div>

          <OrnamentalDivider className="my-6" />

          <p className="type-letter text-plum">{flower.message}</p>
          <p className="mt-5 text-xs text-plum-soft">always, from this little world</p>
        </div>
      </motion.div>
    </Modal>
  )
}
