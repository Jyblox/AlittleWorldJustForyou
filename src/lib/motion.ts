import type { Transition, Variants } from 'framer-motion'

/**
 * Shared motion tokens for "A Little World Made for You".
 * A single, slow, dreamy easing curve keeps interactions cohesive.
 */
export const dreamEase = [0.22, 1, 0.36, 1] as const

export const softEase: Transition = {
  duration: 0.7,
  ease: dreamEase,
}

export const quickEase: Transition = {
  duration: 0.35,
  ease: dreamEase,
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: softEase },
  exit: { opacity: 0, y: -12, transition: quickEase },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: softEase },
  exit: { opacity: 0, transition: quickEase },
}

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94, y: 12 },
  visible: { opacity: 1, scale: 1, y: 0, transition: softEase },
  exit: { opacity: 0, scale: 0.97, transition: quickEase },
}

export const stagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.06,
    },
  },
}

/** Root variants for animated page or view transitions. */
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 18, filter: 'blur(6px)' },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease: dreamEase },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: 'blur(4px)',
    transition: { duration: 0.3, ease: dreamEase },
  },
}

/** The first entrance feels like a world slowly coming into focus. */
export const welcomeTransition: Variants = {
  initial: { opacity: 0, scale: 1.025, filter: 'blur(10px)' },
  animate: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 1.1, ease: dreamEase },
  },
  exit: {
    opacity: 0,
    scale: 1.04,
    filter: 'blur(12px)',
    transition: { duration: 0.55, ease: dreamEase },
  },
}
