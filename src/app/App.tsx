import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { LazyGameHost } from '@/game/LazyGameHost'
import { AppShell } from '@/components/layout/AppShell'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { AppUpdateNotice } from '@/components/layout/AppUpdateNotice'
import { TransitionVeil } from '@/components/layout/TransitionVeil'
import { DestinationPage } from '@/pages/DestinationPage'
import { LittleGamesPage } from '@/pages/LittleGamesPage'
import { LoveGardenPage } from '@/pages/LoveGardenPage'
import { LoveLettersPage } from '@/pages/LoveLettersPage'
import { MemoriesScrapbookPage } from '@/pages/MemoriesScrapbookPage'
import { PromiseRoomPage } from '@/pages/PromiseRoomPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { SurprisePage } from '@/pages/SurprisePage'
import { WelcomePage } from '@/pages/WelcomePage'
import { AdventureGatePage } from '@/pages/AdventureGatePage'
import { CreatorStudioPage } from '@/pages/CreatorStudioPage'
import { CodeEntryPage } from '@/pages/CodeEntryPage'
import { RecipientWelcomePage } from '@/pages/RecipientWelcomePage'
import { destinationById } from '@/data/destinations'
import { useAdventureState } from '@/hooks/useAdventureState'
import { setMusicEnabled, setSoundEffectsEnabled } from '@/lib/audio'
import { pageTransition, welcomeTransition } from '@/lib/motion'
import {
  hashFor,
  isDestination,
  routeFromHash,
  type DestinationId,
  type Screen,
} from '@/lib/routes'
import { getActiveOrDefault, startDefaultAdventure } from '@/lib/adventure'
import {
  consolidateState,
  getState,
  shouldUnlockSurprise,
  updateState,
} from '@/lib/storage'
import {
  hasCompletedWelcome,
  markWelcomeCompleted,
} from '@/lib/welcome'

const APP_NAME = 'A Little World Made for You'

function titleFor(showWelcome: boolean, screen: Screen) {
  if (showWelcome) return `Welcome · ${APP_NAME}`
  if (screen === 'home') return `Play · ${APP_NAME}`
  if (screen === 'settings') return `Settings · ${APP_NAME}`
  if (screen === 'gate') return `Choose an adventure · ${APP_NAME}`
  if (screen === 'create') return `Creator Studio · ${APP_NAME}`
  if (screen === 'code') return `Enter an invitation · ${APP_NAME}`
  if (screen === 'recipient-welcome') return `Your invitation · ${APP_NAME}`
  if (isDestination(screen)) return `${destinationById[screen].title} · ${APP_NAME}`
  return APP_NAME
}

export function App() {
  const adventure = useAdventureState()
  const settings = adventure.settings
  const [showWelcome, setShowWelcome] = useState(() => !hasCompletedWelcome())
  const [screen, setScreen] = useState<Screen>(() =>
    routeFromHash(window.location.hash),
  )
  const [isTransitioning, setIsTransitioning] = useState(false)
  const timers = useRef<number[]>([])
  const depth = useRef(0)

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => window.clearTimeout(timer))
  }, [])

  useEffect(() => {
    consolidateState()
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.dataset.animation = settings.animation
  }, [settings.theme, settings.animation])

  useEffect(() => {
    setMusicEnabled(settings.music)
  }, [settings.music])

  useEffect(() => {
    setSoundEffectsEnabled(settings.soundEffects)
  }, [settings.soundEffects])

  useEffect(() => {
    if (showWelcome) return
    const destinationId = isDestination(screen) ? screen : null
    if (!destinationId) return
    if (getState().progress.visited.includes(destinationId)) return
    updateState((state) => ({
      ...state,
      progress: {
        ...state.progress,
        visited: [...state.progress.visited, destinationId],
      },
    }))
  }, [showWelcome, screen])

  useEffect(() => {
    if (!showWelcome && screen === 'surprise' && !adventure.progress.surpriseUnlocked && !shouldUnlockSurprise(adventure)) {
      window.history.replaceState({ awlmy: true, awlmyDepth: depth.current }, '', hashFor('home'))
      setScreen('home')
    }
  }, [showWelcome, screen, adventure])

  useEffect(() => {
    if (adventure.progress.surpriseUnlocked) return
    if (!shouldUnlockSurprise(adventure)) return
    updateState((state) => ({
      ...state,
      progress: { ...state.progress, surpriseUnlocked: true },
    }))
  }, [adventure])

  useEffect(() => {
    depth.current = Number(window.history.state?.awlmyDepth ?? 0)

    function onPop(event: PopStateEvent) {
      depth.current = Number(event.state?.awlmyDepth ?? 0)
      const next = routeFromHash(window.location.hash)
      if (next === 'surprise' && !getState().progress.surpriseUnlocked && !shouldUnlockSurprise(getState())) {
        window.history.replaceState({ awlmy: true, awlmyDepth: depth.current }, '', hashFor('home'))
        setScreen('home')
        return
      }
      setScreen(next)
    }

    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (!showWelcome && !window.location.hash) {
      window.history.replaceState({ awlmy: true, awlmyDepth: 0 }, '', hashFor(screen))
    }
  }, [showWelcome, screen])

  useEffect(() => {
    document.title = titleFor(showWelcome, screen)
  }, [showWelcome, screen])

  function navigate(next: Screen) {
    if (showWelcome || next === screen) return
    if (next === 'surprise' && !getState().progress.surpriseUnlocked && !shouldUnlockSurprise(getState())) {
      window.alert('The Final Surprise is still locked. Complete the adventure requirements first.')
      return
    }
    const nextDepth = depth.current + 1
    window.history.pushState(
      { awlmy: true, awlmyDepth: nextDepth },
      '',
      hashFor(next),
    )
    depth.current = nextDepth
    setScreen(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goBack() {
    if (depth.current > 0) {
      window.history.back()
    } else {
      navigate('home')
    }
  }

  function handleWelcomeStart() {
    if (isTransitioning) return
    setIsTransitioning(true)
    markWelcomeCompleted()

    timers.current.push(
      window.setTimeout(() => {
        depth.current = 0
        window.history.replaceState({ awlmy: true, awlmyDepth: 0 }, '', hashFor('gate'))
        setScreen('gate')
        setShowWelcome(false)
        timers.current.push(
          window.setTimeout(() => {
            setIsTransitioning(false)
            timers.current = []
          }, 450),
        )
      }, 900),
    )
  }

  return (
    <MotionConfig
      reducedMotion={settings.animation === 'full' ? 'user' : 'always'}
    >
      <AppShell>
        <AppUpdateNotice />
        <AnimatePresence mode="wait">
          {showWelcome ? (
            <motion.div
              key="welcome"
              variants={welcomeTransition}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-1 flex-col"
            >
              <WelcomePage
                isLeaving={isTransitioning}
                onStart={handleWelcomeStart}
              />
            </motion.div>
          ) : (
            <motion.div
              key={screen}
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-1 flex-col"
            >
              {screen === 'gate' ? (
                <AdventureGatePage
                  onCreate={() => navigate('create')}
                  onEnterCode={() => navigate('code')}
                  onPlayDefault={() => {
                    startDefaultAdventure()
                    navigate('home')
                    window.location.reload()
                  }}
                />
              ) : screen === 'create' ? (
                <CreatorStudioPage onBack={() => navigate('gate')} />
              ) : screen === 'code' ? (
                <CodeEntryPage onBack={() => navigate('gate')} onRedeemed={() => navigate('recipient-welcome')} />
              ) : screen === 'recipient-welcome' ? (
                <RecipientWelcomePage
                  adventure={getActiveOrDefault()}
                  onStart={() => navigate('home')}
                />
              ) : screen === 'home' ? (
                <LazyGameHost onOpenCollection={() => navigate('memories')} />
              ) : screen === 'garden' ? (
                <LoveGardenPage onBack={goBack} />
              ) : screen === 'memories' ? (
                <MemoriesScrapbookPage onBack={goBack} />
              ) : screen === 'letters' ? (
                <LoveLettersPage onBack={goBack} />
              ) : screen === 'promise' ? (
                <PromiseRoomPage onBack={goBack} />
              ) : screen === 'games' ? (
                <LittleGamesPage onBack={goBack} />
              ) : screen === 'surprise' ? (
                <SurprisePage
                  onBack={goBack}
                  onNavigateHome={() => navigate('home')}
                />
              ) : screen === 'settings' ? (
                <SettingsPage onBack={goBack} />
              ) : isDestination(screen) ? (
                <DestinationPage
                  destination={destinationById[screen]}
                  onBack={goBack}
                  onNavigate={(id: DestinationId) => navigate(id)}
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>

        {!showWelcome && (isDestination(screen) || screen === 'settings') && (
          <BottomNavigation
            activeId={screen}
            onNavigate={(id: Screen) => navigate(id)}
          />
        )}
        <TransitionVeil active={isTransitioning} />
      </AppShell>
    </MotionConfig>
  )
}
