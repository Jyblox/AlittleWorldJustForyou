import { useEffect, useState, type ReactNode } from 'react'
import { Globe, ShieldCheck } from 'lucide-react'
import { getAccessToken, isSupabaseConfigured, startGoogleSignIn, consumeOAuthCallback } from '@/lib/supabase'

interface Props { children: ReactNode }

export function EmailOtpGate({ children }: Props) {
  const [ready, setReady] = useState(!isSupabaseConfigured())
  const [signedIn, setSignedIn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    let active = true
    let appListener: { remove: () => Promise<void> } | undefined

    const completeSignIn = async (callbackUrl?: string) => {
      try {
        if (callbackUrl) {
          const accepted = consumeOAuthCallback(callbackUrl)
          if (!accepted) return
          const { Browser } = await import('@capacitor/browser')
          await Browser.close().catch(() => undefined)
        } else {
          consumeOAuthCallback()
        }
        const token = await getAccessToken()
        if (active) {
          setSignedIn(Boolean(token))
          setReady(true)
          if (!token) setError('Google returned to the app, but the session could not be verified. Please try again.')
        }
      } catch {
        if (active) {
          setError('Could not finish Google sign-in. Please try again.')
          setReady(true)
        }
      }
    }

    void (async () => {
      try {
        const { Capacitor } = await import('@capacitor/core')
        if (Capacitor.isNativePlatform()) {
          const { App } = await import('@capacitor/app')
          appListener = await App.addListener('appUrlOpen', ({ url }) => {
            if (url.startsWith('com.alittleworld.madeforyou://auth/callback')) void completeSignIn(url)
          })
          const launch = await App.getLaunchUrl()
          if (launch?.url?.startsWith('com.alittleworld.madeforyou://auth/callback')) {
            await completeSignIn(launch.url)
            return
          }
        }
        await completeSignIn()
      } catch {
        if (active) setReady(true)
      }
    })()

    return () => {
      active = false
      void appListener?.remove()
    }
  }, [])

  if (!isSupabaseConfigured()) return <>{children}</>
  if (!ready) return <div className="grid min-h-[60svh] place-items-center text-sm text-plum-soft">Checking your sign-in…</div>
  if (signedIn) return <><div className="fixed right-3 top-3 z-50 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow">Signed in</div>{children}</>

  function signIn() {
    setBusy(true)
    setError(null)
    try {
      void startGoogleSignIn().catch((cause) => {
        setError(cause instanceof Error ? cause.message : 'Google sign-in could not start. Please try again.')
        setBusy(false)
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Google sign-in could not start. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="relative grid min-h-[100svh] place-items-center bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_48%,color-mix(in_srgb,var(--color-blush)_70%,transparent)_100%)] px-5 py-10">
      <section className="paper-surface w-full max-w-md rounded-[2rem] p-6 text-center shadow-lifted sm:p-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-blush-soft text-dusty-rose-ink ring-1 ring-blush"><ShieldCheck size={28} /></span>
        <p className="type-eyebrow mt-6 text-dusty-rose-ink">secure cloud access</p>
        <h1 className="type-title mt-3 text-3xl text-plum">Continue with Google</h1>
        <p className="type-body mt-3 text-sm text-plum-soft">Sign in securely with your Google account. No separate app password or email code is needed.</p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-blush-soft px-3 py-2 text-sm text-plum-soft">{error}</p>}
        <button type="button" onClick={signIn} disabled={busy} className="mt-7 flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-70">
          <Globe size={19} aria-hidden="true" />
          {busy ? 'Opening Google…' : 'Continue with Google'}
        </button>
        <p className="mt-5 text-xs text-plum-muted">Your Google password is entered only on Google's sign-in page.</p>
      </section>
    </div>
  )
}
