import { Suspense, lazy, useSyncExternalStore } from 'react'

/**
 * Phaser touches `document` at import time, so the game module must never be
 * imported during SSR. The loader runs only after the first client render and
 * also keeps the large engine out of the initial bundle.
 */
const GameHost = lazy(() =>
  import('./GameHost').then((module) => ({ default: module.GameHost })),
)

interface LazyGameHostProps {
  onOpenCollection?: () => void
}

function GameLoading() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-blush via-cream to-blush-soft">
      <div className="flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-gradient-to-br from-rose to-dusty-rose text-3xl text-cream shadow-lifted">
        ♥
      </div>
      <p className="type-eyebrow text-dusty-rose-ink">
        growing a little world for you…
      </p>
    </div>
  )
}

const noopSubscribe = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

/** True only after hydration, so SSR never imports Phaser. */
function useClientReady(): boolean {
  return useSyncExternalStore(noopSubscribe, getClientSnapshot, getServerSnapshot)
}

export function LazyGameHost({ onOpenCollection }: LazyGameHostProps) {
  const clientReady = useClientReady()

  if (!clientReady) return <GameLoading />

  return (
    <Suspense fallback={<GameLoading />}>
      <GameHost onOpenCollection={onOpenCollection} />
    </Suspense>
  )
}
