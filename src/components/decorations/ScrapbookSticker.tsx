import { Heart, Sparkles, Star } from 'lucide-react'
import { FlowerIllustration } from '@/components/decorations/FlowerIllustration'
import type { MemorySticker } from '@/data/memories'
import { cn } from '@/lib/cn'

interface ScrapbookStickerProps {
  kind: MemorySticker
  className?: string
}

const ICONS = {
  heart: Heart,
  star: Star,
  sparkle: Sparkles,
} as const

const TONES = {
  heart: 'bg-blush text-dusty-rose-ink ring-rose/50',
  star: 'bg-[#f7efdc] text-rose-gold-ink ring-rose-gold/35',
  sparkle: 'bg-[#efe8f5] text-plum ring-[#d8cbe4]',
} as const

/** Small decorative scrapbook stickers; purely visual, like paper ephemera. */
export function ScrapbookSticker({ kind, className }: ScrapbookStickerProps) {
  if (kind === 'flower') {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-full bg-cream/80 p-1 ring-1 ring-rose/30 shadow-soft',
          className,
        )}
      >
        <FlowerIllustration kind="blossom" className="h-full w-full" />
      </span>
    )
  }

  const Icon = ICONS[kind]
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-full ring-1 shadow-soft',
        TONES[kind],
        className,
      )}
    >
      <Icon size={18} strokeWidth={1.7} />
    </span>
  )
}
