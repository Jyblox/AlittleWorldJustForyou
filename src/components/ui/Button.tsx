import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'quiet'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonBaseProps {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
  isLoading?: boolean
  fullWidth?: boolean
}

type ButtonProps = ButtonBaseProps &
  Omit<HTMLMotionProps<'button'>, 'children'> &
  Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-plum text-cream shadow-[0_14px_34px_-16px_rgba(73,51,68,0.85)] hover:bg-[#5b4156] hover:shadow-[0_18px_42px_-18px_rgba(73,51,68,0.9)]',
  secondary:
    'surface-blush text-plum hover:bg-blush hover:shadow-[0_18px_44px_-20px_rgba(199,125,152,0.75)]',
  ghost:
    'border border-rose-gold/30 bg-cream/40 text-plum hover:border-dusty-rose/50 hover:bg-blush-soft',
  quiet: 'text-plum-soft hover:bg-blush-soft hover:text-plum',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-4 text-sm gap-2',
  md: 'min-h-12 px-6 text-sm gap-2.5',
  lg: 'min-h-14 px-8 text-base gap-3',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  isLoading = false,
  fullWidth = false,
  className,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      whileHover={isDisabled ? undefined : { y: -2 }}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-full font-medium',
        'transition-[background-color,border-color,box-shadow,color] duration-300',
        'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-dusty-rose-ink',
        'disabled:cursor-not-allowed disabled:opacity-55',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <span
          aria-hidden="true"
          className="animate-orbit h-4 w-4 rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        icon && iconPosition === 'left' && <span aria-hidden="true">{icon}</span>
      )}
      <span>{children}</span>
      {!isLoading && icon && iconPosition === 'right' && (
        <span aria-hidden="true">{icon}</span>
      )}
    </motion.button>
  )
}
