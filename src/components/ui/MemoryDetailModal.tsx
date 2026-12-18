import { useEffect, useId, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { ArrowLeft, ArrowRight, Heart, X } from 'lucide-react'
import { ScrapbookSticker } from '@/components/decorations/ScrapbookSticker'
import { MemoryPhoto } from '@/components/ui/MemoryPhoto'
import type { Memory } from '@/data/memories'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { cn } from '@/lib/cn'
import { dreamEase, quickEase } from '@/lib/motion'
import { formatMemoryDate } from '@/lib/memories'

interface MemoryDetailProps {
  memory: Memory | null
  position: number
  total: number
  direction: 1 | -1
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
}

interface MemoryDetailDialogProps extends MemoryDetailProps {
  /** Provided by the app wrapper; omitted in render-based checks. */
  container?: HTMLElement | null
}

const detailVariants: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 54 : -54,
    filter: 'blur(6px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.55, ease: dreamEase },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -54 : 54,
    filter: 'blur(6px)',
    transition: quickEase,
  }),
}

/** Testable dialog body; the same component is portalled in the live app. */
export function MemoryDetailDialog({
  memory,
  position,
  total,
  direction,
  onClose,
  onPrevious,
  onNext,
  container = null,
}: MemoryDetailDialogProps) {
  const titleId = useId()
  const dialogRef: RefObject<HTMLDivElement | null> = useDialogBehavior(
    Boolean(memory),
    onClose,
  )

  useEffect(() => {
    if (!memory) return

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
  }, [memory, onPrevious, onNext])

  if (!memory) return null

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
          data-memory-detail-id={memory.id}
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.45, ease: dreamEase }}
          className="paper-surface relative max-h-[min(92svh,50rem)] w-full max-w-4xl overflow-y-auto rounded-[2rem] p-5 shadow-lifted sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close memory"
            className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-blush transition-colors hover:bg-blush"
          >
            <X size={18} aria-hidden="true" />
          </button>

          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={memory.id}
              custom={direction}
              variants={detailVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="relative"
            >
              <div className="flex flex-wrap items-center gap-3 pr-12">
                <ScrapbookSticker
                  kind={memory.sticker}
                  className="h-10 w-10 shrink-0 rotate-[-7deg] p-1.5"
                />
                <p className="type-eyebrow text-dusty-rose-ink">
                  {memory.category} · memory {position} of {total}
                </p>
              </div>

              <div className="mt-4 grid gap-6 md:grid-cols-[1.05fr_0.95fr] md:gap-8">
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="washi-tape absolute -top-3 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rotate-2 rounded-[2px]"
                  />
                  <MemoryPhoto
                    memory={memory}
                    eager
                    className="aspect-[4/3] w-full rounded-[1.4rem] shadow-soft"
                  />
                  <p className="type-letter mt-4 text-dusty-rose-ink">
                    {memory.caption}
                  </p>
                </div>

                <div>
                  <p className="type-eyebrow text-plum-muted">
                    {formatMemoryDate(memory.date)}
                  </p>
                  <h2 id={titleId} className="type-title mt-2 text-plum">
                    {memory.title}
                  </h2>
                  <div className="mt-4 h-px bg-gradient-to-r from-rose-gold/35 via-blush-deep/50 to-transparent" />
                  <div className="type-body mt-5 space-y-4 text-plum-soft">
                    {memory.story.split('\n\n').map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                  <p className="mt-6 inline-flex items-center gap-2 text-xs text-dusty-rose-ink">
                    <Heart size={13} fill="currentColor" aria-hidden="true" />
                    kept safely in our little world
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-rose-gold/15 pt-5">
            <button
              type="button"
              onClick={onPrevious}
              aria-label="Previous memory"
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full bg-blush-soft px-4 text-sm font-medium text-plum',
                'ring-1 ring-blush transition-colors hover:bg-blush',
              )}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            <p className="type-eyebrow text-center text-[9px] text-plum-muted">
              swipe through our story
            </p>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next memory"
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

/** Portalled memory detail used by the scrapbook page. */
export function MemoryDetailModal(props: MemoryDetailProps) {
  const container = typeof document === 'undefined' ? null : document.body
  return <MemoryDetailDialog {...props} container={container} />
}
