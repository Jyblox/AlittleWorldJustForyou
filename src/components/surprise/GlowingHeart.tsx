import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/cn'

interface GlowingHeartProps {
  size?: number
  className?: string
}

/** A softly pulsing heart with two light rings; no image asset required. */
export function GlowingHeart({ size = 96, className }: GlowingHeartProps) {
  return (
    <motion.div
      aria-hidden="true"
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
      animate={{ y: [0, -7, 0] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.span
        className="absolute inset-[-18%] rounded-full bg-rose blur-2xl"
        animate={{ opacity: [0.35, 0.75, 0.35], scale: [0.94, 1.12, 0.94] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        className="absolute inset-[-12%] rounded-full border border-[#f6d7a7]/50"
        animate={{ opacity: [0.15, 0.7, 0.15], scale: [0.9, 1.18, 0.9] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        className="absolute inset-[-2%] rounded-full border border-cream/25"
        animate={{ opacity: [0.3, 0.05, 0.3], scale: [1, 1.08, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Heart
        className="relative h-full w-full text-[#f6d7a7] drop-shadow-[0_0_18px_rgba(246,215,167,0.65)]"
        fill="currentColor"
        strokeWidth={1}
      />
    </motion.div>
  )
}
