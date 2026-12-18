import { useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Check,
  Flower2,
  Heart,
  Images,
  Mail,
  Pause,
  Play,
  Settings,
  Sparkles,
  Star,
  Wand2,
  X,
} from 'lucide-react'
import { flowers } from '@/data/flowers'
import { letters } from '@/data/letters'
import { memories } from '@/data/memories'
import { themeOptions } from '@/data/themes'
import {
  ANIMATION_PREFERENCES,
  updateState,
  type AnimationPreference,
  type ThemeId,
} from '@/lib/storage'
import { useAdventureState } from '@/hooks/useAdventureState'
import { getHud, setHud, showDialogue, subscribeHud } from '../bridge'
import { PersonalizeStudio } from './PersonalizeStudio'
import { cn } from '@/lib/cn'

type Tab = 'menu' | 'personalize' | 'journal' | 'bag' | 'memories' | 'letters' | 'settings'

const titles: Record<Tab, string> = {
  menu: 'Paused',
  personalize: 'Personalize World',
  journal: 'Quest journal',
  bag: 'Little satchel',
  memories: 'Scrapbook',
  letters: 'Love letters',
  settings: 'Settings',
}

interface PauseMenuProps {
  onOpenCollection?: () => void
}

/** Everything lives behind one pause button so the play screen stays clean. */
export function PauseMenu({ onOpenCollection }: PauseMenuProps) {
  const hud = useSyncExternalStore(subscribeHud, getHud, getHud)
  const [tab, setTab] = useState<Tab>('menu')
  const state = useAdventureState()

  function close() {
    setHud({ paused: false })
    setTab('menu')
  }

  const unlockedMemories = state.progress.memories
  const unlockedLetters = state.progress.letters
  const quests = state.world.completedQuests

  return (
    <AnimatePresence>
      {hud.paused && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-veil p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Pause menu"
        >
          <motion.div
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="paper-surface flex max-h-[85svh] w-full max-w-lg flex-col overflow-hidden rounded-[2rem] shadow-lifted"
          >
            <div className="flex items-center justify-between border-b border-rose-gold/15 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-2">
                {tab !== 'menu' && (
                  <button
                    type="button"
                    aria-label="Back"
                    onClick={() => setTab('menu')}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-soft text-plum"
                  >
                    <ArrowLeft size={16} />
                  </button>
                )}
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-plum">
                  {titles[tab]}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Resume game"
                onClick={close}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-plum text-cream transition-transform active:scale-90"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
              {tab === 'menu' && (
                <div className="grid gap-2.5">
                  <button
                    type="button"
                    onClick={close}
                    className="flex min-h-14 items-center gap-3 rounded-2xl bg-gradient-to-r from-rose to-dusty-rose px-5 text-left font-semibold text-cream shadow-soft"
                  >
                    <Play size={18} fill="currentColor" aria-hidden="true" />
                    Keep exploring
                  </button>
                  {([
                    ['personalize', Wand2, 'Place photos & gifts', `${state.world.personalItems.length} placed`],
                    ['journal', BookOpen, 'Quest journal', `${quests.length} finished`],
                    ['bag', Backpack, 'Little satchel', `${state.world.hearts.length} hearts`],
                    ['memories', Images, 'Scrapbook', `${unlockedMemories.length}/${memories.length}`],
                    ['letters', Mail, 'Love letters', `${unlockedLetters.length}/${letters.length}`],
                    ['settings', Settings, 'Settings', themeOptions.find((t) => t.id === state.settings.theme)?.name ?? ''],
                  ] as const).map(([id, Icon, label, hint]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTab(id)}
                      className="flex min-h-14 items-center gap-3 rounded-2xl bg-blush-soft/70 px-5 text-left ring-1 ring-blush transition-colors hover:bg-blush"
                    >
                      <Icon size={18} className="text-dusty-rose-ink" aria-hidden="true" />
                      <span className="flex-1 text-sm font-medium text-plum">{label}</span>
                      <span className="text-xs text-plum-soft">{hint}</span>
                    </button>
                  ))}
                  {onOpenCollection && (
                    <button
                      type="button"
                      onClick={() => {
                        close()
                        onOpenCollection()
                      }}
                      className="mt-2 flex min-h-12 items-center gap-3 rounded-2xl px-5 text-left text-sm text-plum-soft ring-1 ring-rose-gold/15 transition-colors hover:bg-blush-soft"
                    >
                      <Images size={17} aria-hidden="true" />
                      Open the full scrapbook
                    </button>
                  )}
                </div>
              )}

              {tab === 'personalize' && <PersonalizeStudio />}

              {tab === 'journal' && (
                <div className="grid gap-3">
                  {[
                    { id: 'garden-hearts', title: 'Find the hidden hearts', target: 5, hint: 'Five glowing hearts wait across the garden.' },
                    { id: 'forest-memories', title: 'Gather the lost memories', target: 4, hint: 'Four memories hide among the twilight forest trees.' },
                    { id: 'town-trivia', title: 'Answer the town quiz', target: 1, hint: 'Prove you know the little things about us.' },
                    { id: 'lake-hearts', title: 'Find the lakeside hearts', target: 5, hint: 'Five hearts shimmer around the dreamy lake.' },
                    { id: 'secret-finale', title: 'Uncover what was kept for you', target: 3, hint: 'Three final secrets wait in the hideaway.' },
                  ].map((quest) => {
                    const done = Math.min(state.world.quests[quest.id] ?? 0, quest.target)
                    const complete = quests.includes(quest.id)
                    return (
                      <div key={quest.id} className="rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/20">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-plum">{quest.title}</p>
                          <span className={cn('rounded-full px-2.5 py-1 text-xs', complete ? 'bg-plum text-cream' : 'bg-blush-soft text-plum-soft')}>
                            {complete ? 'complete' : `${done}/${quest.target}`}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-plum-soft">{quest.hint}</p>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blush-soft">
                          <div className="h-full rounded-full bg-rose transition-[width]" style={{ width: `${(done / quest.target) * 100}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {tab === 'bag' && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {[
                    { icon: Heart, label: 'Hidden hearts', value: `${state.world.hearts.length}/5` },
                    { icon: Flower2, label: 'Flowers', value: `${flowers.filter((f) => state.progress.flowers.includes(f.id)).length}/${flowers.length}` },
                    { icon: Star, label: 'Secret stars', value: `${state.world.stars.length}` },
                    { icon: Sparkles, label: 'Gifts', value: `${state.world.gifts.length}` },
                    { icon: Images, label: 'Memories', value: `${unlockedMemories.length}/${memories.length}` },
                    { icon: Mail, label: 'Letters', value: `${unlockedLetters.length}/${letters.length}` },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex flex-col items-center gap-1 rounded-2xl bg-blush-soft/70 p-4 text-center ring-1 ring-blush">
                      <Icon size={20} className="text-dusty-rose-ink" aria-hidden="true" />
                      <span className="text-xs font-medium text-plum">{label}</span>
                      <span className="font-[family-name:var(--font-display)] text-xl text-plum">{value}</span>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'memories' && (
                <div className="grid gap-2.5">
                  {memories.map((memory) => {
                    const found = unlockedMemories.includes(memory.id)
                    return (
                      <div key={memory.id} className={cn('rounded-2xl p-3.5 ring-1', found ? 'bg-cream/80 ring-rose-gold/20' : 'bg-blush-soft/50 ring-blush')}>
                        <p className="text-sm font-medium text-plum">
                          {found ? memory.title : 'A memory still lost'}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-plum-soft">
                          {found ? memory.caption : 'Find the photograph hidden in the world.'}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}

              {tab === 'letters' && (
                <div className="grid gap-2.5">
                  {letters.map((letter) => {
                    const open = unlockedLetters.includes(letter.id)
                    return (
                      <button
                        key={letter.id}
                        type="button"
                        disabled={!open}
                        onClick={() =>
                          showDialogue({
                            speaker: letter.title,
                            portrait: 'letter',
                            lines: [...letter.paragraphs, letter.closing],
                          })
                        }
                        className={cn(
                          'flex items-center gap-3 rounded-2xl p-3.5 text-left ring-1',
                          open ? 'bg-cream/80 ring-rose-gold/20' : 'bg-blush-soft/50 text-plum-muted ring-blush',
                        )}
                      >
                        <Mail size={18} className="shrink-0 text-dusty-rose-ink" aria-hidden="true" />
                        <span className="flex-1 text-sm font-medium">{open ? letter.shortTitle : 'A sealed letter'}</span>
                        {open && <Check size={15} className="text-rose-gold-ink" aria-hidden="true" />}
                      </button>
                    )
                  })}
                </div>
              )}

              {tab === 'settings' && (
                <div className="grid gap-5">
                  <div>
                    <p className="type-eyebrow text-dusty-rose-ink">Theme</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {themeOptions.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          aria-pressed={state.settings.theme === theme.id}
                          onClick={() => updateState((s) => ({ ...s, settings: { ...s.settings, theme: theme.id as ThemeId } }))}
                          className={cn(
                            'flex items-center gap-2 rounded-xl p-2.5 text-left text-xs ring-1',
                            state.settings.theme === theme.id ? 'bg-blush ring-2 ring-dusty-rose' : 'bg-cream/70 ring-rose-gold/15',
                          )}
                        >
                          <span className="flex gap-0.5" aria-hidden="true">
                            {theme.swatches.map((color) => (
                              <span key={color} className="h-5 w-2 rounded-full" style={{ backgroundColor: color }} />
                            ))}
                          </span>
                          <span className="text-plum">{theme.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="type-eyebrow text-dusty-rose-ink">Sound & motion</p>
                    <div className="mt-3 grid gap-2">
                      {([
                        ['music', 'Music'],
                        ['soundEffects', 'Sound effects'],
                      ] as const).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          role="switch"
                          aria-checked={state.settings[key]}
                          onClick={() => updateState((s) => ({ ...s, settings: { ...s.settings, [key]: !s.settings[key] } }))}
                          className="flex items-center justify-between rounded-xl bg-cream/70 px-4 py-3 text-sm text-plum ring-1 ring-rose-gold/15"
                        >
                          {label}
                          <span className={cn('flex h-6 w-11 items-center rounded-full p-0.5', state.settings[key] ? 'bg-plum' : 'bg-blush-soft')}>
                            <span className={cn('h-5 w-5 rounded-full bg-cream transition-transform', state.settings[key] && 'translate-x-5')} />
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2 rounded-xl bg-cream/70 p-2 ring-1 ring-rose-gold/15">
                      {ANIMATION_PREFERENCES.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateState((s) => ({ ...s, settings: { ...s.settings, animation: option as AnimationPreference } }))}
                          className={cn(
                            'flex-1 rounded-lg py-2 text-xs font-medium capitalize',
                            state.settings.animation === option ? 'bg-plum text-cream' : 'text-plum-soft',
                          )}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {tab !== 'menu' && (
              <div className="border-t border-rose-gold/15 px-5 py-3 sm:px-7">
                <button
                  type="button"
                  onClick={close}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-plum text-sm font-semibold text-cream"
                >
                  <Pause size={15} aria-hidden="true" />
                  Resume exploring
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
