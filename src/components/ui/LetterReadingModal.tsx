import { useEffect, useId, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { ArrowLeft, ArrowRight, Heart, Sparkles, X } from 'lucide-react'
import { OrnamentalDivider } from '@/components/decorations/BackgroundDecorations'
import type { Letter } from '@/data/letters'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { cn } from '@/lib/cn'
import { dreamEase, quickEase } from '@/lib/motion'

interface LetterReadingProps {
  letter: Letter | null
  position: number
  total: number
  direction: 1 | -1
  justUnlocked: boolean
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
}

interface LetterReadingDialogProps extends LetterReadingProps {
  /** Provided by the app wrapper; omitted in render-based checks. */
  container?: HTMLElement | null
}

const letterVariants: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 58 : -58,
    rotate: direction > 0 ? 1.5 : -1.5,
  }),
  center: {
    opacity: 1,
    x: 0,
    rotate: 0,
    transition: { duration: 0.55, ease: dreamEase },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -58 : 58,
    rotate: direction > 0 ? -1.5 : 1.5,
    transition: quickEase,
  }),
}

/** Testable reading surface; the live app renders it through a portal. */
export function LetterReadingDialog({
  letter,
  position,
  total,
  direction,
  justUnlocked,
  onClose,
  onPrevious,
  onNext,
  container = null,
}: LetterReadingDialogProps) {
  const titleId = useId()
  const dialogRef: RefObject<HTMLDivElement | null> = useDialogBehavior(
    Boolean(letter),
    onClose,
  )

  useEffect(() => {
    if (!letter) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onPrevious()
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNext()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [letter, onPrevious, onNext])

  if (!letter) return null

  const dialog = (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={quickEase}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-veil backdrop-blur-md"
          onClick={onClose}
        />

        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          data-letter-detail-id={letter.id}
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.45, ease: dreamEase }}
          className="paper-surface relative max-h-[min(92svh,52rem)] w-full max-w-3xl overflow-y-auto rounded-[2rem] p-4 shadow-lifted sm:p-7"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close letter"
            className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-blush transition-colors hover:bg-blush"
          >
            <X size={18} aria-hidden="true" />
          </button>

          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.article
              key={letter.id}
              custom={direction}
              variants={letterVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={cn(
                'relative overflow-hidden rounded-[1.5rem] bg-[linear-gradient(155deg,#fffdf9_0%,#fff7f1_52%,#f7e2e8_100%)] p-6 text-center ring-1 ring-[#efe0d6] sm:p-9',
              )}
            >
              <span
                aria-hidden="true"
                className="washi-tape absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-3deg] rounded-[2px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-blush/50 blur-3xl"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-[#f5eadf]/70 blur-3xl"
              />

              <div className="relative">
                <div className="flex flex-wrap items-center justify-center gap-2 pr-12">
                  <p className="type-eyebrow text-dusty-rose-ink">
                    {letter.category} · {position} of {total}
                  </p>
                  {justUnlocked && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-plum px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-cream uppercase">
                      <Sparkles size={10} aria-hidden="true" />
                      newly unlocked
                    </span>
                  )}
                </div>

                <p className="type-letter mt-5 text-plum">Dear you,</p>
                <h2 id={titleId} className="type-title mt-2 text-plum">
                  {letter.title}
                </h2>
                <p className="mt-2 text-xs tracking-wide text-plum-muted uppercase">
                  {letter.eyebrow}
                </p>

                <OrnamentalDivider className="my-6" />

                <div className="type-letter-body mx-auto max-w-xl space-y-4 text-left text-plum">
                  {letter.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                <OrnamentalDivider className="my-6" />

                <p className="type-letter text-dusty-rose-ink">{letter.closing}</p>
                <p className="mt-3 inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-lg text-plum-soft italic">
                  <Heart size={14} fill="currentColor" aria-hidden="true" />
                  {letter.signature}
                </p>
              </div>
            </motion.article>
          </AnimatePresence>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-rose-gold/15 pt-4">
            <button
              type="button"
              onClick={onPrevious}
              aria-label="Previous letter"
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full bg-blush-soft px-4 text-sm font-medium text-plum',
                'ring-1 ring-blush transition-colors hover:bg-blush',
              )}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            <p className="type-eyebrow text-center text-[9px] text-plum-muted">
              read slowly, my love
            </p>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next letter"
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-4 text-sm font-medium text-cream',
                'shadow-soft transition-colors hover:bg-[#5b4156]',
              )}
            >
              <span className="hidden sm:inline">Next</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )

  return container ? createPortal(dialog, container) : dialog
}

/** Portalled letter reader used by the Love Letters page. */
export function LetterReadingModal(props: LetterReadingProps) {
  const container = typeof document === 'undefined' ? null : document.body
  return <LetterReadingDialog {...props} container={container} />
}
