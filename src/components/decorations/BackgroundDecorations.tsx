import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

/** Layered, non-interactive ambience behind the interface. */
export function BackgroundDecorations({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 overflow-hidden', className)}
    >
      <div
        className="animate-breathe absolute -top-32 -left-24 h-96 w-96 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, color-mix(in srgb, var(--color-blush) 90%, transparent), transparent 70%)',
        }}
      />
      <div
        className="animate-breathe absolute -right-32 top-1/4 h-[28rem] w-[28rem] rounded-full blur-3xl [animation-delay:1.6s]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--color-rose) 35%, transparent), transparent 70%)',
        }}
      />
      <div
        className="animate-breathe absolute -bottom-40 left-1/4 h-[30rem] w-[30rem] rounded-full blur-3xl [animation-delay:2.8s]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--color-rose-gold) 20%, transparent), transparent 70%)',
        }}
      />
      <Starfield />
      <FloatingPetals />
    </div>
  )
}

const PETALS = [
  { left: '6%', size: 12, delay: '0s', duration: '22s', tone: 'from-blush to-rose' },
  { left: '18%', size: 9, delay: '6s', duration: '26s', tone: 'from-rose to-dusty-rose' },
  { left: '31%', size: 14, delay: '12s', duration: '24s', tone: 'from-blush-soft to-rose' },
  { left: '44%', size: 8, delay: '3s', duration: '28s', tone: 'from-blush to-rose-gold' },
  { left: '58%', size: 12, delay: '9s', duration: '25s', tone: 'from-rose to-blush' },
  { left: '71%', size: 10, delay: '15s', duration: '23s', tone: 'from-blush-deep to-rose' },
  { left: '84%', size: 13, delay: '2s', duration: '27s', tone: 'from-rose to-dusty-rose' },
  { left: '94%', size: 9, delay: '11s', duration: '24s', tone: 'from-blush to-rose' },
]

export function FloatingPetals() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {PETALS.map((petal, index) => (
        <span
          key={index}
          className={cn(
            'animate-petal-fall absolute -top-16 rounded-[100%_12%_100%_12%] bg-gradient-to-br opacity-0',
            petal.tone,
          )}
          style={
            {
              left: petal.left,
              width: petal.size,
              height: petal.size * 1.3,
              '--petal-delay': petal.delay,
              '--petal-duration': petal.duration,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

const STARS = [
  { top: '12%', left: '12%', size: 2, delay: '0s' },
  { top: '18%', left: '78%', size: 3, delay: '0.8s' },
  { top: '27%', left: '38%', size: 2, delay: '1.4s' },
  { top: '36%', left: '91%', size: 2, delay: '0.3s' },
  { top: '44%', left: '22%', size: 3, delay: '1.9s' },
  { top: '52%', left: '64%', size: 2, delay: '0.6s' },
  { top: '63%', left: '9%', size: 2, delay: '2.2s' },
  { top: '72%', left: '48%', size: 3, delay: '1.1s' },
  { top: '81%', left: '86%', size: 2, delay: '0.4s' },
  { top: '89%', left: '31%', size: 2, delay: '1.7s' },
]

/** Tiny twinkling points of light, purely decorative. */
export function Starfield() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {STARS.map((star, index) => (
        <span
          key={index}
          className="animate-twinkle absolute rounded-full bg-rose-gold"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
            boxShadow:
              '0 0 10px 2px color-mix(in srgb, var(--color-rose) 70%, transparent)',
          }}
        />
      ))}
    </div>
  )
}

/** A delicate divider for letter-like sections. */
export function OrnamentalDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex items-center gap-3 text-rose-gold/70', className)}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-rose-gold/40 to-rose-gold/40" />
      <span className="text-sm">✦</span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-rose-gold/40 to-rose-gold/40" />
    </div>
  )
}
