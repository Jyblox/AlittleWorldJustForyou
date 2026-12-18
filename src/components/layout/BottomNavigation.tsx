import { motion } from 'framer-motion'
import { Flower2, Gamepad2, Gift, Heart, Images, Mail, Settings } from 'lucide-react'
import { destinations } from '@/data/destinations'
import type { Screen } from '@/lib/routes'
import { cn } from '@/lib/cn'
import { quickEase } from '@/lib/motion'

interface BottomNavigationProps {
  activeId?: Screen
  onNavigate: (id: Screen) => void
}

const iconById = {
  garden: Flower2,
  memories: Images,
  games: Gamepad2,
  letters: Mail,
  promise: Heart,
  surprise: Gift,
} as const

/** The only destination navigation rendered in the app. */
export function BottomNavigation({ activeId, onNavigate }: BottomNavigationProps) {
  return (
    <nav
      aria-label="Primary destination navigation"
      className="fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4"
    >
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-10 bg-gradient-to-t from-cream/80 to-transparent" />
      <div className="surface-glass mx-auto flex w-full max-w-2xl items-stretch gap-0.5 overflow-x-auto rounded-[1.6rem] p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {destinations.map((destination) => {
          const Icon = iconById[destination.id]
          const isActive = destination.id === activeId
          return (
            <button
              key={destination.id}
              type="button"
              onClick={() => onNavigate(destination.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={destination.title}
              className={cn(
                'relative flex min-h-14 min-w-[3.25rem] flex-1 flex-col items-center justify-center gap-1 rounded-[1.25rem] px-1.5 py-2 text-center transition-colors duration-300',
                isActive ? 'text-plum' : 'text-plum-soft hover:text-plum',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-active"
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-[1.25rem] bg-blush-soft ring-1 ring-blush"
                  transition={quickEase}
                />
              )}
              <Icon
                size={19}
                strokeWidth={isActive ? 2.1 : 1.7}
                aria-hidden="true"
              />
              <span className="text-[10px] leading-none font-medium tracking-wide whitespace-nowrap">
                {destination.shortLabel}
              </span>
              {destination.isNew && !isActive && (
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-dusty-rose" />
              )}
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          aria-current={activeId === 'settings' ? 'page' : undefined}
          aria-label="Settings"
          className={cn(
            'relative flex min-h-14 min-w-[3.25rem] flex-1 flex-col items-center justify-center gap-1 rounded-[1.25rem] px-1.5 py-2 text-center transition-colors duration-300',
            activeId === 'settings' ? 'text-plum' : 'text-plum-soft hover:text-plum',
          )}
        >
          {activeId === 'settings' && (
            <motion.span
              layoutId="bottom-nav-active"
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-[1.25rem] bg-blush-soft ring-1 ring-blush"
              transition={quickEase}
            />
          )}
          <Settings
            size={19}
            strokeWidth={activeId === 'settings' ? 2.1 : 1.7}
            aria-hidden="true"
          />
          <span className="text-[10px] leading-none font-medium tracking-wide whitespace-nowrap">
            Settings
          </span>
        </button>
      </div>
    </nav>
  )
}
