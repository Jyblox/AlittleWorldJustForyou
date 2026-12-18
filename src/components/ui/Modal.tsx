import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { cn } from '@/lib/cn'
import { quickEase } from '@/lib/motion'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  className?: string
  /** Renders children as the whole note, with the title announced to screen readers only. */
  note?: boolean
}

/** Accessible dialog with focus management, Escape handling and scroll lock. */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  note = false,
}: ModalProps) {
  const dialogRef = useDialogBehavior(open, onClose)
  const titleId = useId()
  const descriptionId = useId()

  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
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
            aria-describedby={!note && description ? descriptionId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'surface-glass relative max-h-[min(85vh,44rem)] w-full max-w-lg overflow-y-auto rounded-[var(--radius-ornate)] p-7 shadow-lifted sm:p-9',
              className,
            )}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-12 h-48 w-48 rounded-full bg-blush/70 blur-3xl"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute top-5 right-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-blush transition-colors hover:bg-blush"
            >
              <X size={18} aria-hidden="true" />
            </button>

            {note ? (
              <h2 id={titleId} className="sr-only">
                {title}
              </h2>
            ) : (
              <div className="relative pr-12">
                <p className="type-eyebrow text-dusty-rose-ink">a little note</p>
                <h2 id={titleId} className="type-title mt-2 text-plum">
                  {title}
                </h2>
                {description && (
                  <p
                    id={descriptionId}
                    className="type-body mt-3 text-sm text-plum-soft"
                  >
                    {description}
                  </p>
                )}
              </div>
            )}

            <div className={cn('relative', note ? 'mt-0' : 'mt-6')}>{children}</div>
            {footer && <div className="relative mt-7 flex flex-wrap gap-3">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  const container = typeof document === 'undefined' ? null : document.body
  return container ? createPortal(dialog, container) : dialog
}
