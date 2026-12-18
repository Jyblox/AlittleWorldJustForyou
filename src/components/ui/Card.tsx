import type { ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/cn'
import { fadeUp } from '@/lib/motion'

export type CardVariant = 'glass' | 'blush' | 'cream'
export type CardPadding = 'sm' | 'md' | 'lg'

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode
  variant?: CardVariant
  padding?: CardPadding
  interactive?: boolean
  animated?: boolean
}

const variants: Record<CardVariant, string> = {
  glass: 'surface-glass',
  blush: 'surface-blush',
  cream: 'bg-cream/85 ring-1 ring-rose-gold/15 shadow-soft',
}

const paddings: Record<CardPadding, string> = {
  sm: 'p-5 sm:p-6',
  md: 'p-6 sm:p-8',
  lg: 'p-7 sm:p-10',
}

export function Card({
  children,
  variant = 'glass',
  padding = 'md',
  interactive = false,
  animated = false,
  className,
  ...props
}: CardProps) {
  return (
    <motion.div
      variants={animated ? fadeUp : undefined}
      whileHover={
        interactive
          ? { y: -4, boxShadow: '0 28px 70px -30px rgba(73, 51, 68, 0.45)' }
          : undefined
      }
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-card)]',
        variants[variant],
        paddings[padding],
        interactive && 'cursor-pointer',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}

interface CardSectionProps {
  children: ReactNode
  className?: string
}

export function CardEyebrow({ children, className }: CardSectionProps) {
  return (
    <p className={cn('type-eyebrow text-dusty-rose-ink', className)}>{children}</p>
  )
}

export function CardTitle({ children, className }: CardSectionProps) {
  return (
    <h3 className={cn('type-heading mt-3 text-plum', className)}>{children}</h3>
  )
}

export function CardText({ children, className }: CardSectionProps) {
  return (
    <p className={cn('type-body mt-3 text-sm text-plum-soft', className)}>
      {children}
    </p>
  )
}
