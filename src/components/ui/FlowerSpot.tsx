import { motion } from 'framer-motion'
import { Check, Lock, Sparkles } from 'lucide-react'
import type { CSSProperties } from 'react'
import { FlowerIllustration } from '@/components/decorations/FlowerIllustration'
import type { Flower } from '@/data/flowers'
import { cn } from '@/lib/cn'

interface FlowerSpotProps {
  flower: Flower
  unlocked: boolean
  onSelect: (flower: Flower) => void
}

/** Touch-friendly garden tile for one collectible flower. */
export function FlowerSpot({ flower, unlocked, onSelect }: FlowerSpotProps) {
  return (
    <motion.button
      type="button"
      data-flower-id={flower.id}
      data-unlocked={unlocked}
      onClick={() => onSelect(flower)}
      aria-label={`${unlocked ? 'Open' : 'Unlock and open'} ${flower.name}`}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'relative flex min-h-[108px] w-full flex-col items-center justify-center rounded-[1.5rem] p-2',
        'transition-opacity duration-500 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-dusty-rose-ink',
        unlocked ? 'opacity-100' : 'opacity-75',
        'sm:absolute sm:w-28',
        flower.position,
      )}
    >
      <span
        aria-hidden="true"
        className="animate-float relative flex h-20 w-20 items-center justify-center sm:h-24 sm:w-24"
        style={{ animationDelay: flower.delay } as CSSProperties}
      >
        <span
          className={cn(
            'absolute inset-2 rounded-full bg-gradient-to-br opacity-80 blur-[2px]',
            flower.accent,
          )}
        />
        <span
          className={cn(
            'absolute inset-3 rounded-full ring-1 ring-white/80',
            unlocked ? 'bg-cream/55 shadow-glow' : 'bg-cream/35',
          )}
        />
        <FlowerIllustration
          kind={flower.kind}
          className="relative h-16 w-16 sm:h-20 sm:w-20"
        />
      </span>

      <span className="relative mt-1 max-w-full truncate text-center text-[11px] leading-tight font-medium text-plum">
        {flower.name}
      </span>

      <span
        aria-hidden="true"
        className={cn(
          'absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full text-white ring-1',
          unlocked ? 'bg-plum/85 ring-plum' : 'bg-rose-gold/85 ring-rose-gold/50',
        )}
      >
        {unlocked ? <Check size={12} /> : <Lock size={12} />}
      </span>

      {unlocked && (
        <span
          aria-hidden="true"
          className="glow-dot absolute top-3 left-3 h-1.5 w-1.5 rounded-full bg-rose-gold"
        />
      )}
      {!unlocked && (
        <Sparkles
          aria-hidden="true"
          size={11}
          className="absolute bottom-3 left-3 text-rose-gold-ink"
        />
      )}
    </motion.button>
  )
}
