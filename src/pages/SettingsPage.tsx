import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  Music,
  Palette,
  RotateCcw,
  RefreshCw,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { themeOptions } from '@/data/themes'
import { playChime } from '@/lib/audio'
import { ANIMATION_PREFERENCES, STORAGE_VERSION } from '@/lib/storage'
import type { AnimationPreference, SettingsState } from '@/lib/storage'
import { useSettings } from '@/hooks/useAdventureState'
import { useProgressSummary } from '@/hooks/useAdventureState'
import { resetProgress, updateState } from '@/lib/storage'
import { cn } from '@/lib/cn'
import { fadeUp, stagger } from '@/lib/motion'

interface SettingsPageProps {
  onBack: () => void
}

const animationLabels: Record<AnimationPreference, string> = {
  full: 'Full',
  gentle: 'Gentle',
  off: 'Off',
}

function SettingToggle({
  label,
  hint,
  icon: Icon,
  checked,
  onChange,
}: {
  label: string
  hint: string
  icon: typeof Music
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <div className="surface-glass flex items-center gap-4 rounded-[1.4rem] p-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush-soft text-dusty-rose-ink ring-1 ring-blush">
        <Icon size={19} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-plum">{label}</p>
        <p className="mt-0.5 text-xs text-plum-soft">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-8 w-14 shrink-0 rounded-full ring-1 transition-colors duration-300',
          checked
            ? 'bg-plum ring-plum'
            : 'bg-blush-soft ring-rose-gold/25',
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 34 }}
          className={cn(
            'absolute top-1 h-6 w-6 rounded-full bg-cream shadow-sm',
            checked ? 'left-7' : 'left-1',
          )}
        />
      </button>
    </div>
  )
}

/** Preferences, themes and progress controls — all read from the versioned store. */
export function SettingsPage({ onBack }: SettingsPageProps) {
  const settings = useSettings()
  const progress = useProgressSummary()
  const [confirmReset, setConfirmReset] = useState(false)
  const [updateStatus, setUpdateStatus] = useState<
    'idle' | 'checking' | 'current' | 'available' | 'error'
  >('idle')
  const [latestUpdateDate, setLatestUpdateDate] = useState<string | null>(null)

  async function checkForUpdates() {
    setUpdateStatus('checking')
    try {
      const response = await fetch(
        'https://api.github.com/repos/Jyblox/AlittleWorldJustForyou/commits/main',
        {
          headers: { Accept: 'application/vnd.github+json' },
          cache: 'no-store',
        },
      )
      if (!response.ok) throw new Error('Update check failed')
      const data = (await response.json()) as {
        commit?: { committer?: { date?: string }; author?: { date?: string } }
      }
      const remoteDate =
        data.commit?.committer?.date ?? data.commit?.author?.date
      if (!remoteDate) throw new Error('Latest version date was unavailable')
      setLatestUpdateDate(remoteDate)
      setUpdateStatus(
        new Date(remoteDate).getTime() > new Date(__APP_BUILD_TIME__).getTime()
          ? 'available'
          : 'current',
      )
    } catch {
      setUpdateStatus('error')
    }
  }

  function updateSettings(patch: Partial<SettingsState>) {
    updateState((state) => ({
      ...state,
      settings: { ...state.settings, ...patch },
    }))
  }

  function handleTheme(id: SettingsState['theme']) {
    updateSettings({ theme: id })
    playChime('soft')
  }

  function handleReset() {
    resetProgress()
    setConfirmReset(false)
  }

  return (
    <div className="relative min-h-[100svh] overflow-hidden pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,color-mix(in_srgb,var(--color-blush)_60%,transparent),transparent_45%)]"
      />

      <Container className="relative z-10 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div variants={fadeUp}>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/80 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20 transition-colors hover:bg-blush-soft"
            >
              <ArrowLeft size={17} aria-hidden="true" />
              Back to Home World
            </button>
          </motion.div>

          <motion.header variants={fadeUp} className="mt-9 text-center">
            <p className="type-eyebrow text-dusty-rose-ink">Settings</p>
            <h1 className="type-title mt-3 text-[clamp(2.2rem,6vw,3.7rem)] text-plum">
              Make this world feel like yours.
            </h1>
            <p className="type-body mx-auto mt-4 max-w-xl text-plum-soft">
              Everything here is saved on this device, so it will still be here
              the next time you come back.
            </p>
          </motion.header>

          <motion.section variants={fadeUp} className="mt-9">
            <div className="surface-glass rounded-[1.75rem] p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="type-eyebrow text-dusty-rose-ink">
                    Overall adventure progress
                  </p>
                  <p className="mt-1 text-xs text-plum-soft">
                    {progress.completed} of {progress.total} little things found
                  </p>
                </div>
                <span className="font-[family-name:var(--font-display)] text-4xl text-plum">
                  {progress.percent}%
                </span>
              </div>
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-blush-soft ring-1 ring-blush">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-rose via-dusty-rose to-rose-gold"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.percent}%` }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                {[
                  { label: 'Flowers', part: progress.flowers },
                  { label: 'Letters', part: progress.letters },
                  { label: 'Memories', part: progress.memories },
                  { label: 'Games', part: progress.games },
                  { label: 'Places', part: progress.places },
                ].map(({ label, part }) => (
                  <div
                    key={label}
                    className="rounded-xl bg-cream/55 px-3 py-2.5 ring-1 ring-rose-gold/15"
                  >
                    <p className="text-plum-muted">{label}</p>
                    <p className="mt-0.5 font-medium text-plum">
                      {part.done} / {part.total}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-8">
            <div className="surface-glass rounded-[1.5rem] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush-soft text-dusty-rose-ink ring-1 ring-blush">
                    <RefreshCw size={19} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-plum">App updates</p>
                    <p className="mt-1 max-w-md text-xs leading-relaxed text-plum-soft">
                      Check whether a newer version has been published.
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={checkForUpdates}
                  disabled={updateStatus === 'checking'}
                >
                  {updateStatus === 'checking' ? 'Checking…' : 'Check for updates'}
                </Button>
              </div>
              {updateStatus !== 'idle' && (
                <p className="mt-4 rounded-xl bg-cream/65 px-3 py-3 text-xs leading-relaxed text-plum-soft" role="status" aria-live="polite">
                  {updateStatus === 'checking' && 'Checking the latest published GitHub version…'}
                  {updateStatus === 'current' && 'You’re up to date with the latest published version.'}
                  {updateStatus === 'available' && (
                    <>
                      A newer version is available on GitHub
                      {latestUpdateDate
                        ? ` (published ${new Date(latestUpdateDate).toLocaleString()}).`
                        : '.'}{' '}
                      If you installed the Android APK, you’ll need to install a newly built APK to update the app; this check cannot replace the APK automatically.
                    </>
                  )}
                  {updateStatus === 'error' && 'Could not check for updates. Please check your internet connection and try again.'}
                </p>
              )}
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-10">
            <div className="flex items-center gap-2">
              <Palette size={17} className="text-dusty-rose-ink" aria-hidden="true" />
              <h2 className="type-heading text-plum">Themes</h2>
            </div>
            <p className="mt-1 text-sm text-plum-soft">
              The whole world changes with your choice.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {themeOptions.map((theme) => {
                const active = settings.theme === theme.id
                return (
                  <button
                    key={theme.id}
                    type="button"
                    data-theme-option={theme.id}
                    aria-pressed={active}
                    onClick={() => handleTheme(theme.id)}
                    className={cn(
                      'paper-surface relative flex items-center gap-4 rounded-[1.5rem] p-4 text-left transition-transform duration-300 hover:-translate-y-1',
                      active && 'ring-2 ring-dusty-rose',
                    )}
                  >
                    <span className="flex shrink-0 gap-1" aria-hidden="true">
                      {theme.swatches.map((color) => (
                        <span
                          key={color}
                          className="h-10 w-6 rounded-full ring-1 ring-plum/10"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="type-heading block text-lg text-plum">
                        {theme.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-plum-soft">
                        {theme.tagline}
                      </span>
                    </span>
                    {active && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-plum text-cream">
                        <Check size={16} aria-hidden="true" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-10">
            <div className="flex items-center gap-2">
              <Sparkles size={17} className="text-dusty-rose-ink" aria-hidden="true" />
              <h2 className="type-heading text-plum">Sound & motion</h2>
            </div>
            <div className="mt-5 grid gap-3">
              <SettingToggle
                label="Music"
                hint="A soft, looping little melody"
                icon={Music}
                checked={settings.music}
                onChange={(next) => updateSettings({ music: next })}
              />
              <SettingToggle
                label="Sound effects"
                hint="Gentle chimes when you unlock something"
                icon={Volume2}
                checked={settings.soundEffects}
                onChange={(next) => {
                  updateSettings({ soundEffects: next })
                  if (next) playChime('soft')
                }}
              />
            </div>

            <div className="surface-glass mt-3 rounded-[1.4rem] p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush-soft text-dusty-rose-ink ring-1 ring-blush">
                  <Wand2 size={19} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-plum">Animations</p>
                  <p className="mt-0.5 text-xs text-plum-soft">
                    Choose how much movement you would like
                  </p>
                </div>
              </div>
              <div
                className="mt-4 grid grid-cols-3 gap-2 rounded-full bg-blush-soft p-1 ring-1 ring-blush"
                aria-label="Animation preference"
              >
                {ANIMATION_PREFERENCES.map((option) => {
                  const active = settings.animation === option
                  return (
                    <button
                      key={option}
                      type="button"
                      data-animation-option={option}
                      aria-pressed={active}
                      onClick={() => updateSettings({ animation: option })}
                      className={cn(
                        'min-h-10 rounded-full text-xs font-semibold transition-colors',
                        active
                          ? 'bg-plum text-cream shadow-soft'
                          : 'text-plum-soft hover:text-plum',
                      )}
                    >
                      {animationLabels[option]}
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.section>

          <motion.section variants={fadeUp} className="mt-10">
            <div className="surface-blush flex flex-wrap items-center justify-between gap-4 rounded-[1.6rem] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream/80 text-dusty-rose-ink ring-1 ring-blush">
                  <RotateCcw size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-plum">Start fresh</p>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-plum-soft">
                    Clear flowers, letters, memories, games and the final
                    surprise. Your theme and preferences stay exactly as they
                    are.
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(true)}
              >
                Reset progress
              </Button>
            </div>
          </motion.section>

          <motion.p
            variants={fadeUp}
            className="mt-8 text-center text-[11px] text-plum-muted"
          >
            Saved locally · data version {STORAGE_VERSION}
          </motion.p>
        </motion.div>
      </Container>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all progress?"
        description="This clears every flower, letter, memory, game and surprise you have found. Your chosen theme and sound settings will be kept."
        footer={
          <>
            <Button variant="quiet" onClick={() => setConfirmReset(false)}>
              Keep my progress
            </Button>
            <Button variant="primary" onClick={handleReset}>
              Yes, start fresh
            </Button>
          </>
        }
      >
        <p className="type-body text-plum-soft">
          This cannot be undone, but the world will still be here waiting for
          you.
        </p>
      </Modal>
    </div>
  )
}
