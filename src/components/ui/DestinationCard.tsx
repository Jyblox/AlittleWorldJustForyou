import { motion } from 'framer-motion'
import { ArrowUpRight, Check, LockKeyhole, Sparkles } from 'lucide-react'
import type { Destination } from '@/data/destinations'
import { cn } from '@/lib/cn'

interface DestinationCardProps {
  destination: Destination
  onSelect: (id: Destination['id']) => void
  className?: string
  locked?: boolean
}

/** Reusable map tile used for every destination in the garden. */
export function DestinationCard({
  destination,
  onSelect,
  className,
  locked = false,
}: DestinationCardProps) {
  const Icon = destination.icon

  return (
    <motion.button
      type="button"
      onClick={() => { if (!locked) onSelect(destination.id) }}
      disabled={locked}
      aria-disabled={locked}
      whileHover={{ y: -5, rotate: 0 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`Enter ${destination.title}`}
      className={cn(
        'group relative w-full rounded-[1.75rem] bg-cream/82 p-5 text-left ring-1 ring-white/80 shadow-soft backdrop-blur-md',
        'min-h-24 transition-shadow duration-300 hover:shadow-lifted disabled:cursor-not-allowed disabled:opacity-75',
        'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-dusty-rose-ink',
        'sm:absolute sm:w-60',
        destination.mapClass,
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 rounded-[1.75rem] bg-gradient-to-br opacity-70',
          destination.gradient,
        )}
      />

      <span className="relative flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-2xl ring-1 shadow-soft',
            destination.accent,
          )}
        >
          <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
        </span>

        <span className="flex flex-col items-end gap-1">
          {locked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-plum px-2.5 py-1 text-[10px] font-semibold tracking-wide text-cream"><LockKeyhole size={10} /> locked</span>
          ) : destination.isNew && (
            <span className="inline-flex items-center gap-1 rounded-full bg-plum px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-cream uppercase">
              <Sparkles size={10} aria-hidden="true" />
              new
            </span>
          )}
          <span className="type-eyebrow text-plum-soft/80">{destination.index}</span>
        </span>
      </span>

      <span className="relative mt-4 block">
        <span className="type-heading block text-plum">{destination.title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-plum-soft">
          {destination.tagline}
        </span>
      </span>

      <span className="relative mt-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-dusty-rose-ink">
          {locked ? (
            <><LockKeyhole size={13} aria-hidden="true" /> complete the quests first</>
          ) : destination.discovered ? (
            <>
              <Check size={13} aria-hidden="true" />
              visited
            </>
          ) : (
            <>
              <Sparkles size={13} aria-hidden="true" />
              discover
            </>
          )}
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-plum text-cream transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </span>
    </motion.button>
  )
}
