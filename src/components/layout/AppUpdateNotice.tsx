import { useCallback, useEffect, useState } from 'react'
import { Bell, RefreshCw, X } from 'lucide-react'

const CURRENT_VERSION = '1.0.1'
const UPDATE_MANIFEST = `${import.meta.env.BASE_URL}app-update.json`

type UpdateInfo = { version?: string; title?: string; releaseNotes?: string }

function isNewerVersion(remote: string, current: string) {
  const a = remote.split('.').map((part) => Number(part) || 0)
  const b = current.split('.').map((part) => Number(part) || 0)
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if ((a[i] ?? 0) > (b[i] ?? 0)) return true
    if ((a[i] ?? 0) < (b[i] ?? 0)) return false
  }
  return false
}

export function AppUpdateNotice() {
  const [update, setUpdate] = useState<UpdateInfo | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [checking, setChecking] = useState(false)
  const [checked, setChecked] = useState(false)

  const checkForUpdate = useCallback(async () => {
    setChecking(true)
    try {
      const response = await fetch(`${UPDATE_MANIFEST}?check=${Date.now()}`, { cache: 'no-store' })
      if (!response.ok) throw new Error('Update check unavailable')
      const info = (await response.json()) as UpdateInfo
      setUpdate(info.version && isNewerVersion(info.version, CURRENT_VERSION) ? info : null)
      setChecked(true)
    } catch {
      // The app remains usable when offline or when the update service is unavailable.
    } finally {
      setChecking(false)
    }
  }, [])

  useEffect(() => {
    void checkForUpdate()
    const interval = window.setInterval(() => void checkForUpdate(), 6 * 60 * 60 * 1000)
    const onOnline = () => void checkForUpdate()
    window.addEventListener('online', onOnline)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('online', onOnline)
    }
  }, [checkForUpdate])

  if (!update || dismissed) return null

  return (
    <aside role="status" aria-live="polite" className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[100] mx-auto flex max-w-xl items-start gap-3 rounded-2xl border border-rose-gold/30 bg-cream p-4 text-plum shadow-2xl">
      <span className="mt-0.5 rounded-xl bg-rose-gold/15 p-2"><Bell size={19} /></span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{update.title || 'A new app update is available'}</p>
        <p className="mt-1 text-sm text-plum-soft">Version {update.version} is ready. {update.releaseNotes || 'The latest improvements are ready to install.'}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-plum px-4 py-2 text-sm font-semibold text-cream">
          <RefreshCw size={15} /> Update now
        </button>
      </div>
      <button type="button" aria-label="Dismiss update notice" onClick={() => setDismissed(true)} className="rounded-full p-1 text-plum-soft"><X size={18} /></button>
    </aside>
  )
}
