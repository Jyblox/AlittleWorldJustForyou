import { cn } from '@/lib/cn'

interface LoadingProps {
  className?: string
  label?: string
}

/** A petal-like loader with an accessible status message. */
export function PetalLoader({ className, label = 'Loading' }: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex flex-col items-center gap-4', className)}
    >
      <div className="relative h-14 w-14">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            aria-hidden="true"
            className="animate-breathe absolute top-1/2 left-1/2 h-5 w-3 -translate-x-1/2 -translate-y-1/2 rounded-[100%_10%_100%_10%] bg-gradient-to-br from-rose to-dusty-rose"
            style={{
              transform: `translate(-50%, -50%) rotate(${index * 90}deg) translateY(-13px)`,
              animationDelay: `${index * 0.18}s`,
            }}
          />
        ))}
        <span
          aria-hidden="true"
          className="glow-dot absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-gold"
        />
      </div>
      <span className="type-eyebrow text-plum-soft">{label}</span>
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function LoadingDots({ className, label = 'Loading' }: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2', className)}
    >
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          aria-hidden="true"
          className="animate-breathe h-2 w-2 rounded-full bg-dusty-rose"
          style={{ animationDelay: `${index * 0.2}s` }}
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function Skeleton({ className }: LoadingProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-shimmer rounded-2xl bg-[linear-gradient(90deg,var(--color-blush-soft)_0%,var(--color-blush)_50%,var(--color-blush-soft)_100%)] bg-[length:200%_100%]',
        className,
      )}
    />
  )
}
