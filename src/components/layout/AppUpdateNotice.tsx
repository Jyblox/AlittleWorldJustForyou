import { useEffect, useState } from 'react'
import { Bell, Download, X } from 'lucide-react'

const CURRENT_VERSION = '1.0.0'
const UPDATE_MANIFEST = 'https://alittle-world-just-foryou-tx3i-git-backend-supabas-509154-twam5.vercel.app/app-update.json'

type UpdateInfo = { version?: string; title?: string; releaseNotes?: string; downloadUrl?: string }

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

  useEffect(() => {
    let active = true
    async function checkForUpdate() {
      try {
        const response = await fetch(`${UPDATE_MANIFEST}?check=${Date.now()}`, { cache: 'no-store' })
        if (!response.ok) return
        const info = (await response.json()) as UpdateInfo
        if (active && info.version && isNewerVersion(info.version, CURRENT_VERSION)) {
          setUpdate(info)
        }
      } catch {
        // Offline: keep the app usable and check again on the next launch.
      }
    }
    void checkForUpdate()
    const interval = window.setInterval(() => void checkForUpdate(), 6 * 60 * 60 * 1000)
    return () => { active = false; window.clearInterval(interval) }
  }, [])

  if (!update || dismissed) return null

  return (
    <aside role="status" aria-live="polite" className="fixed inset-x-3 top-3 z-[100] mx-auto flex max-w-xl items-start gap-3 rounded-2xl border border-rose-gold/30 bg-cream p-4 text-plum shadow-2xl">
      <span className="mt-0.5 rounded-xl bg-rose-gold/15 p-2"><Bell size={19} /></span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{update.title || 'A new app update is available'}</p>
        <p className="mt-1 text-sm text-plum-soft">Version {update.version} is ready. {update.releaseNotes || 'Update the app to get the latest improvements.'}</p>
        <a href={update.downloadUrl || 'https://github.com/Jyblox/AlittleWorldJustForyou/actions'} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-plum px-4 py-2 text-sm font-semibold text-cream">
          <Download size={15} /> Get update
        </a>
      </div>
      <button type="button" aria-label="Dismiss update notice" onClick={() => setDismissed(true)} className="rounded-full p-1 text-plum-soft"><X size={18} /></button>
    </aside>
  )
}
