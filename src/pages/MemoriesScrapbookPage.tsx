import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  CalendarDays,
  Images,
  LayoutGrid,
  List,
} from 'lucide-react'
import { FloatingPetals } from '@/components/decorations/BackgroundDecorations'
import { ScrapbookSticker } from '@/components/decorations/ScrapbookSticker'
import { Container } from '@/components/ui/Container'
import { MemoryDetailModal } from '@/components/ui/MemoryDetailModal'
import { MemoryPhoto } from '@/components/ui/MemoryPhoto'
import { PolaroidCard } from '@/components/ui/PolaroidCard'
import { MEMORY_CATEGORIES, type MemoryCategory } from '@/data/memories'
import { useMemoryCollection } from '@/hooks/useMemoryCollection'
import { cn } from '@/lib/cn'
import {
  allMemories,
  filterMemories,
  formatMemoryDate,
  getAdjacentMemory,
  groupMemoriesByMonth,
  memoryCountByCategory,
} from '@/lib/memories'
import { fadeUp, stagger } from '@/lib/motion'

type ScrapbookView = 'gallery' | 'timeline'

interface MemoriesScrapbookPageProps {
  onBack: () => void
}

/** Interactive scrapbook: filter, browse and open each saved memory. */
export function MemoriesScrapbookPage({ onBack }: MemoriesScrapbookPageProps) {
  const [category, setCategory] = useState<MemoryCategory>('All')
  const [view, setView] = useState<ScrapbookView>('gallery')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [direction, setDirection] = useState<1 | -1>(1)
  const { discover } = useMemoryCollection()

  const visibleMemories = useMemo(
    () => filterMemories(allMemories, category),
    [category],
  )
  const timeline = useMemo(
    () => groupMemoriesByMonth(visibleMemories),
    [visibleMemories],
  )
  const activeIndex = activeId
    ? visibleMemories.findIndex((memory) => memory.id === activeId)
    : -1
  const activeMemory = activeIndex >= 0 ? visibleMemories[activeIndex] : null

  function openMemory(id: string) {
    discover(id)
    setDirection(1)
    setActiveId(id)
  }

  function closeMemory() {
    setActiveId(null)
  }

  function navigateMemory(step: 1 | -1) {
    if (!activeId) return
    const next = getAdjacentMemory(visibleMemories, activeId, step)
    if (!next) return
    discover(next.id)
    setDirection(step)
    setActiveId(next.id)
  }

  function selectCategory(next: MemoryCategory) {
    setCategory(next)
    setActiveId(null)
  }

  return (
    <div className="relative min-h-[100svh] overflow-hidden pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_0%,rgb(248_220_232_/_0.85),transparent_42%),radial-gradient(circle_at_92%_18%,rgb(233_168_191_/_0.24),transparent_38%)]"
      />
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <FloatingPetals />
      </div>

      <Container className="relative z-10 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-start justify-between gap-4"
          >
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/80 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20 transition-colors hover:bg-blush-soft"
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Back to Home World
            </button>
            <ScrapbookSticker
              kind="flower"
              className="h-12 w-12 rotate-6 bg-cream/80"
            />
          </motion.div>

          <motion.header variants={fadeUp} className="mt-9 text-center sm:mt-11">
            <p className="type-eyebrow text-dusty-rose-ink">Our Memories</p>
            <h1 className="type-title mt-3 text-[clamp(2.3rem,6vw,3.8rem)] text-plum">
              Pages from a life with you.
            </h1>
            <p className="type-body mx-auto mt-4 max-w-2xl text-plum-soft">
              A little journal of ordinary days worth keeping. Change the view,
              choose a chapter, then open a polaroid to read the whole story.
            </p>
          </motion.header>

          <motion.div
            variants={fadeUp}
            className="paper-surface mt-9 rounded-[1.75rem] p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Images size={16} className="text-dusty-rose-ink" aria-hidden="true" />
                <p className="type-eyebrow text-dusty-rose-ink">Chapters</p>
              </div>
              <div
                className="inline-flex rounded-full bg-blush-soft p-1 ring-1 ring-blush"
                aria-label="Scrapbook view"
              >
                <button
                  type="button"
                  onClick={() => setView('gallery')}
                  aria-pressed={view === 'gallery'}
                  className={cn(
                    'inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors',
                    view === 'gallery'
                      ? 'bg-plum text-cream shadow-soft'
                      : 'text-plum-soft hover:text-plum',
                  )}
                >
                  <LayoutGrid size={14} aria-hidden="true" />
                  Gallery
                </button>
                <button
                  type="button"
                  onClick={() => setView('timeline')}
                  aria-pressed={view === 'timeline'}
                  className={cn(
                    'inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors',
                    view === 'timeline'
                      ? 'bg-plum text-cream shadow-soft'
                      : 'text-plum-soft hover:text-plum',
                  )}
                >
                  <List size={14} aria-hidden="true" />
                  Timeline
                </button>
              </div>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {MEMORY_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => selectCategory(item)}
                  aria-pressed={category === item}
                  className={cn(
                    'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-xs font-medium transition-colors',
                    category === item
                      ? 'bg-dusty-rose-ink text-cream'
                      : 'bg-cream/80 text-plum-soft ring-1 ring-rose-gold/20 hover:bg-blush-soft',
                  )}
                >
                  {item}
                  <span
                    className={cn(
                      'flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px]',
                      category === item
                        ? 'bg-cream/20'
                        : 'bg-blush-soft text-dusty-rose-ink',
                    )}
                  >
                    {memoryCountByCategory[item]}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>

          <AnimatePresence mode="wait" initial={false}>
            {view === 'gallery' ? (
              <motion.section
                key={`gallery-${category}`}
                data-scrapbook-view="gallery"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mt-9"
              >
                <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                  <h2 className="type-heading text-plum">
                    {category === 'All' ? 'Every polaroid' : `${category} polaroids`}
                  </h2>
                  <p className="type-eyebrow text-[9px] text-plum-muted">
                    {visibleMemories.length} saved moments
                  </p>
                </div>

                {visibleMemories.length > 0 ? (
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleMemories.map((memory, index) => (
                      <PolaroidCard
                        key={memory.id}
                        memory={memory}
                        index={index}
                        onOpen={openMemory}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="surface-glass rounded-[1.5rem] p-8 text-center text-sm text-plum-soft">
                    No memories in this chapter yet.
                  </p>
                )}
              </motion.section>
            ) : (
              <motion.section
                key={`timeline-${category}`}
                data-scrapbook-view="timeline"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mt-9"
              >
                <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                  <h2 className="type-heading text-plum">Our timeline</h2>
                  <p className="type-eyebrow text-[9px] text-plum-muted">
                    newest first
                  </p>
                </div>

                <div className="paper-surface rounded-[1.75rem] p-5 sm:p-7">
                  {timeline.map((group) => (
                    <div key={group.month} className="relative pl-8 pb-8 last:pb-0">
                      <span
                        aria-hidden="true"
                        className="absolute top-3 bottom-0 left-[9px] w-px bg-gradient-to-b from-dusty-rose/60 via-blush-deep/50 to-transparent"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-2 left-0 h-[19px] w-[19px] rounded-full bg-plum ring-4 ring-blush-soft"
                      />
                      <p className="type-eyebrow text-dusty-rose-ink">
                        {group.month}
                      </p>

                      <div className="mt-4 space-y-3">
                        {group.items.map((memory) => (
                          <button
                            key={memory.id}
                            type="button"
                            data-memory-id={memory.id}
                            onClick={() => openMemory(memory.id)}
                            aria-label={`Open memory: ${memory.title}`}
                            className="surface-glass flex w-full min-h-24 items-center gap-4 rounded-[1.25rem] p-3 text-left transition-colors hover:bg-blush-soft"
                          >
                            <MemoryPhoto
                              memory={memory}
                              className="h-20 w-20 shrink-0 rounded-xl sm:h-24 sm:w-28"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="type-heading block text-lg text-plum">
                                {memory.title}
                              </span>
                              <span className="mt-1 block text-xs text-plum-muted">
                                {formatMemoryDate(memory.date)} · {memory.category}
                              </span>
                              <span className="mt-1 block truncate text-sm text-plum-soft">
                                {memory.caption}
                              </span>
                            </span>
                            <CalendarDays
                              size={16}
                              className="shrink-0 text-dusty-rose-ink"
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <motion.p
            variants={fadeUp}
            className="mt-10 text-center text-xs leading-relaxed text-plum-muted"
          >
            These are sample pages. Replace the entries in the memories data
            file with your own photos, dates and words when you are ready.
          </motion.p>
        </motion.div>
      </Container>

      <MemoryDetailModal
        memory={activeMemory}
        position={activeIndex + 1}
        total={visibleMemories.length}
        direction={direction}
        onClose={closeMemory}
        onPrevious={() => navigateMemory(-1)}
        onNext={() => navigateMemory(1)}
      />
    </div>
  )
}
