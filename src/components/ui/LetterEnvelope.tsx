import { motion } from 'framer-motion'
import { Check, Lock, MailOpen, Sparkles } from 'lucide-react'
import type { Letter } from '@/data/letters'
import { cn } from '@/lib/cn'

interface LetterEnvelopeProps {
  letter: Letter
  unlocked: boolean
  opened: boolean
  onSelect: (id: string) => void
}

/** Animated, touch-friendly envelope used for every collectible letter. */
export function LetterEnvelope({
  letter,
  unlocked,
  opened,
  onSelect,
}: LetterEnvelopeProps) {
  return (
    <motion.button
      type="button"
      data-letter-id={letter.id}
      data-unlocked={unlocked}
      data-opened={opened}
      onClick={() => onSelect(letter.id)}
      aria-label={`${unlocked ? 'Open' : 'Unlock and open'} letter: ${letter.title}`}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="paper-surface group relative flex min-h-[17rem] w-full flex-col items-center rounded-[1.6rem] p-4 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dusty-rose-ink"
    >
      <span
        aria-hidden="true"
        className="washi-tape absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-[-4deg] rounded-[2px]"
      />

      <span
        aria-hidden="true"
        className="relative mt-4 block h-36 w-full max-w-56"
        style={{ perspective: '800px' }}
      >
        <span
          className={cn(
            'absolute inset-x-2 bottom-1 top-5 rounded-[0.7rem] bg-gradient-to-br shadow-soft ring-1 ring-[#e6d6c8]',
            letter.accent,
          )}
        />

        <motion.span
          className="absolute inset-x-3 bottom-7 top-7 flex items-center justify-center rounded-[0.5rem] bg-[#fffdf8] px-3 shadow-[0_-8px_18px_-16px_rgb(73_51_68_/_0.8)] ring-1 ring-[#eee1d8]"
          initial={false}
          animate={{ y: opened ? -52 : 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="type-letter text-dusty-rose-ink">
            {letter.shortTitle}
          </span>
        </motion.span>

        <span
          className="absolute inset-x-2 bottom-1 top-12 rounded-b-[0.7rem] bg-gradient-to-b from-[#f3d9dd] to-[#e9c2cd] shadow-[0_10px_22px_-16px_rgb(73_51_68_/_0.7)] ring-1 ring-[#dfb9c5]"
          style={{ clipPath: 'polygon(0 34%, 50% 76%, 100% 34%, 100% 100%, 0 100%)' }}
        />

        <motion.span
          className="absolute inset-x-2 top-5 h-24 origin-top rounded-t-[0.7rem] bg-gradient-to-b from-[#fbe7ec] to-[#e9c2cd] ring-1 ring-[#dfb9c5]"
          style={{
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            backfaceVisibility: 'hidden',
          }}
          initial={false}
          animate={{ rotateX: opened ? -168 : 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.span
          aria-hidden="true"
          className="absolute top-[5.2rem] left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-plum text-cream shadow-[0_6px_14px_-6px_rgb(73_51_68_/_0.9)] ring-2 ring-[#fff8f1]/60"
          initial={false}
          animate={{ opacity: opened ? 0 : 1, scale: opened ? 0.6 : 1 }}
          transition={{ duration: 0.3 }}
        >
          <span className="font-[family-name:var(--font-display)] text-lg">
            {letter.seal}
          </span>
        </motion.span>
      </span>

      <span className="mt-5 block px-1">
        <span className="type-eyebrow block text-[9px] text-dusty-rose-ink">
          {letter.category}
        </span>
        <span className="type-heading mt-1 block text-lg text-plum">
          {letter.title}
        </span>
        <span className="mt-1 flex items-center justify-center gap-1.5 text-xs text-plum-soft">
          {unlocked ? (
            <>
              <Check size={13} className="text-plum" aria-hidden="true" />
              opened before
            </>
          ) : (
            <>
              <Lock size={13} className="text-rose-gold-ink" aria-hidden="true" />
              tap to unlock
            </>
          )}
        </span>
      </span>

      <span
        aria-hidden="true"
        className={cn(
          'absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full ring-1',
          opened
            ? 'bg-plum text-cream ring-plum'
            : unlocked
              ? 'bg-blush-soft text-dusty-rose-ink ring-blush'
              : 'bg-[#f5eadf] text-rose-gold-ink ring-rose-gold/25',
        )}
      >
        {opened ? (
          <MailOpen size={15} />
        ) : unlocked ? (
          <Sparkles size={15} />
        ) : (
          <Lock size={14} />
        )}
      </span>
    </motion.button>
  )
}
