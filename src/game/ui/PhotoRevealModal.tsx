import { useEffect, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Flower2, Gift, Heart, Images, Mail, ScrollText, X } from 'lucide-react'
import {
  getPhotoReveal,
  hidePhotoReveal,
  subscribePhotoReveal,
  type PhotoRevealState,
} from '../bridge'

const KIND_ICON: Record<PhotoRevealState['kind'], typeof Images> = {
  photo: Images,
  memory: Images,
  letter: Mail,
  note: ScrollText,
  flower: Flower2,
  gift: Gift,
}

const KIND_LABEL: Record<PhotoRevealState['kind'], string> = {
  photo: 'A Photograph Left for You',
  memory: 'A Memory Surfaced',
  letter: 'A Personal Letter',
  note: 'A Hidden Message',
  flower: 'A Flower Message',
  gift: 'A Special Gift',
}

function PhotoPanel({ item }: { item: PhotoRevealState }) {
  const Icon = KIND_ICON[item.kind]

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        hidePhotoReveal()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-veil p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <motion.div
        initial={{ scale: 0.92, y: 18 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="paper-surface relative max-h-[88svh] w-full max-w-md overflow-y-auto rounded-[2rem] p-5 shadow-lifted sm:p-6"
      >
        <button
          type="button"
          onClick={hidePhotoReveal}
          aria-label="Close"
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-blush-soft text-plum ring-1 ring-blush transition-transform active:scale-90"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2 pr-10">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush-soft text-dusty-rose-ink">
            <Icon size={16} aria-hidden="true" />
          </span>
          <p className="type-eyebrow text-[10px] text-dusty-rose-ink">
            {KIND_LABEL[item.kind]}
          </p>
        </div>

        <h3 className="type-title mt-3 text-2xl text-plum">{item.title}</h3>

        {item.imageUrl && (
          <div className="mt-4 overflow-hidden rounded-[1.25rem] bg-cream p-2.5 shadow-soft ring-1 ring-rose-gold/20">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="max-h-64 w-full rounded-[0.9rem] object-cover"
            />
          </div>
        )}

        {item.caption && (
          <p className="type-body mt-4 whitespace-pre-line text-sm leading-relaxed text-plum-soft">
            {item.caption}
          </p>
        )}

        {item.subtitle && (
          <p className="type-letter mt-3 flex items-center gap-1.5 text-sm text-dusty-rose-ink">
            <Heart size={13} fill="currentColor" aria-hidden="true" />
            {item.subtitle}
          </p>
        )}

        <button
          type="button"
          onClick={hidePhotoReveal}
          className="mt-5 flex min-h-11 w-full items-center justify-center rounded-full bg-plum text-xs font-semibold text-cream transition-transform active:scale-95"
        >
          Keep exploring
        </button>
      </motion.div>
    </motion.div>
  )
}

export function PhotoRevealModal() {
  const item = useSyncExternalStore(
    subscribePhotoReveal,
    getPhotoReveal,
    getPhotoReveal,
  )

  return (
    <AnimatePresence>
      {item && <PhotoPanel key={item.id} item={item} />}
    </AnimatePresence>
  )
}
