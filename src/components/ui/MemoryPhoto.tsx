import { useState } from 'react'
import { Images } from 'lucide-react'
import { ScrapbookSticker } from '@/components/decorations/ScrapbookSticker'
import type { Memory } from '@/data/memories'
import { cn } from '@/lib/cn'

interface MemoryPhotoProps {
  memory: Memory
  className?: string
  eager?: boolean
}

/** Renders a replaceable photo with a decorative fallback when it is missing. */
export function MemoryPhoto({
  memory,
  className,
  eager = false,
}: MemoryPhotoProps) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null)
  const failed = failedPhoto === memory.image

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[1.25rem] bg-gradient-to-br ring-1 ring-white/80',
        memory.tint,
        className,
      )}
    >
      {failed || !memory.image ? (
        <div
          role="img"
          aria-label={`${memory.imageAlt}. Sample photo placeholder.`}
          data-memory-photo="fallback"
          className="flex h-full w-full flex-col items-center justify-center px-4 text-center"
        >
          <ScrapbookSticker
            kind={memory.sticker}
            className="h-14 w-14 rotate-[-7deg] p-2"
          />
          <p className="type-letter mt-3 text-dusty-rose-ink">photo goes here</p>
          <p className="mt-1 text-[10px] tracking-wide text-plum-muted uppercase">
            replace in memories.ts
          </p>
        </div>
      ) : (
        <img
          src={memory.image}
          alt={memory.imageAlt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          data-memory-photo="photo"
          onError={() => setFailedPhoto(memory.image ?? null)}
          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-dream)]"
        />
      )}
      <Images
        size={12}
        aria-hidden="true"
        className="absolute right-2 bottom-2 rounded-full bg-cream/70 p-0.5 text-plum-soft opacity-70"
      />
    </div>
  )
}
