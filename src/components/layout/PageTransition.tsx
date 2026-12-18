import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { pageTransition } from '@/lib/motion'

interface PageTransitionProps {
  children: ReactNode
  className?: string
}

/** Wrap a view to give it a soft fade/blur entrance. */
export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  )
}
