import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

const BULBS = [
  { left: '5%', delay: '0s', tone: 'bg-[#f6d7a7]' },
  { left: '17%', delay: '0.9s', tone: 'bg-[#f4cada]' },
  { left: '29%', delay: '0.3s', tone: 'bg-[#f6d7a7]' },
  { left: '41%', delay: '1.4s', tone: 'bg-[#efc0d1]' },
  { left: '53%', delay: '0.6s', tone: 'bg-[#f6d7a7]' },
  { left: '65%', delay: '1.1s', tone: 'bg-[#f4cada]' },
  { left: '77%', delay: '0.2s', tone: 'bg-[#f6d7a7]' },
  { left: '89%', delay: '1.6s', tone: 'bg-[#efc0d1]' },
]

/** A soft string of fairy lights draped across the Promise Room. */
export function PromiseLights({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-x-0 top-0 h-28', className)}
    >
      <svg
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-20 w-full"
        fill="none"
      >
        <path
          d="M0 2 Q 12.5 17, 25 7 T 50 9 T 75 7 T 100 3"
          stroke="rgb(255 248 241 / 0.32)"
          strokeWidth="0.35"
        />
      </svg>
      {BULBS.map((bulb, index) => (
        <span
          key={index}
          className={cn(
            'animate-twinkle absolute top-[1.9rem] h-2.5 w-2.5 rounded-full',
            bulb.tone,
          )}
          style={
            {
              left: bulb.left,
              animationDelay: bulb.delay,
              boxShadow: '0 0 10px 3px rgb(246 215 167 / 0.55)',
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
