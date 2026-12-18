import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { ScrapbookSticker } from '@/components/decorations/ScrapbookSticker'
import { MemoryPhoto } from '@/components/ui/MemoryPhoto'
import type { Memory } from '@/data/memories'
import { formatMemoryDate } from '@/lib/memories'

interface PolaroidCardProps {
  memory: Memory
  index: number
  onOpen: (id: string) => void
}

/** Touch-friendly polaroid tile used in the gallery view. */
export function PolaroidCard({ memory, index, onOpen }: PolaroidCardProps) {
  return (
    <motion.button
      type="button"
      data-memory-id={memory.id}
      aria-label={`Open memory: ${memory.title}`}
      onClick={() => onOpen(memory.id)}
      style={{ rotate: index % 2 === 0 ? -1.4 : 1.4 }}
      whileHover={{ y: -6, rotate: 0 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="paper-surface group relative min-h-[22rem] rounded-[1.4rem] p-3 pb-5 text-left shadow-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dusty-rose-ink sm:min-h-[24rem]"
    >
      <span
        aria-hidden="true"
        className="washi-tape absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 rounded-[2px] opacity-90"
      />
      <ScrapbookSticker
        kind={memory.sticker}
        className="absolute top-7 right-6 z-10 h-11 w-11 rotate-6"
      />

      <MemoryPhoto
        memory={memory}
        className="h-44 w-full rounded-[0.9rem] sm:h-52"
      />

      <span className="mt-4 block px-1">
        <span className="type-heading block text-plum">{memory.title}</span>
        <span
          className="mt-1 block leading-snug text-dusty-rose-ink"
          style={{
            fontFamily: 'var(--font-handwritten)',
            fontSize: 'clamp(1.05rem, 2vw, 1.35rem)',
          }}
        >
          {memory.caption}
        </span>
        <span className="mt-3 flex items-center justify-between gap-2 border-t border-rose-gold/15 pt-2">
          <span className="type-eyebrow text-[9px] text-plum-muted">
            {formatMemoryDate(memory.date)}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-dusty-rose-ink">
            open <ArrowUpRight size={13} aria-hidden="true" />
          </span>
        </span>
      </span>
    </motion.button>
  )
}
