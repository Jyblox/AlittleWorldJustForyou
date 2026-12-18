import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { quickEase } from '@/lib/motion'

export interface NavLink {
  label: string
  href: string
  icon?: React.ReactNode
}

interface NavigationProps {
  brand: React.ReactNode
  links: NavLink[]
  activeHref?: string
  action?: React.ReactNode
  className?: string
}

/** Responsive, accessible navigation with a touch-friendly mobile menu. */
export function Navigation({
  brand,
  links,
  activeHref,
  action,
  className,
}: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className={cn('relative z-40 w-full', className)}>
      <nav
        aria-label="Primary navigation"
        className="surface-glass mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-full px-5 py-2.5 sm:px-7"
      >
        <a
          href="#top"
          className="flex min-h-11 items-center gap-2 rounded-full pr-2 font-[family-name:var(--font-display)] text-xl font-semibold tracking-wide"
        >
          {brand}
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const isActive = link.href === activeHref
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-11 items-center gap-2 rounded-full px-4 text-sm transition-colors duration-300',
                    isActive
                      ? 'text-plum'
                      : 'text-plum-soft hover:bg-blush-soft hover:text-plum',
                  )}
                >
                  {link.icon && <span aria-hidden="true">{link.icon}</span>}
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-blush-soft ring-1 ring-blush"
                      transition={quickEase}
                    />
                  )}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="hidden md:block">{action}</div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-blush md:hidden"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={quickEase}
            className="surface-glass mx-4 mt-3 rounded-3xl p-3 md:hidden"
          >
            <ul className="flex flex-col">
              {links.map((link) => {
                const isActive = link.href === activeHref
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        'flex min-h-12 items-center gap-3 rounded-2xl px-4 text-sm',
                        isActive
                          ? 'bg-blush-soft text-plum'
                          : 'text-plum-soft hover:bg-blush-soft',
                      )}
                    >
                      {link.icon && <span aria-hidden="true">{link.icon}</span>}
                      {link.label}
                    </a>
                  </li>
                )
              })}
            </ul>
            {action && <div className="mt-2 px-1">{action}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
