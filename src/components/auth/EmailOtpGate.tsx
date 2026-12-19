import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Mail, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { getAccessToken, isSupabaseConfigured, sendEmailOtp, verifyEmailOtp } from '@/lib/supabase'

interface Props { children: ReactNode }

export function EmailOtpGate({ children }: Props) {
  const [ready, setReady] = useState(!isSupabaseConfigured())
  const [signedIn, setSignedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    let active = true
    getAccessToken().then((token) => {
      if (active) { setSignedIn(Boolean(token)); setReady(true) }
    }).catch(() => { if (active) setReady(true) })
    return () => { active = false }
  }, [])

  if (!isSupabaseConfigured()) return <>{children}</>
  if (!ready) return <div className="grid min-h-[60svh] place-items-center text-sm text-plum-soft">Checking your sign-in…</div>
  if (signedIn) return <>{children}</>

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError(null); setMessage(null)
    try {
      if (!sent) {
        await sendEmailOtp(email)
        setSent(true)
        setMessage('A sign-in code has been sent. Check your inbox and spam folder.')
      } else {
        await verifyEmailOtp(email, code)
        setSignedIn(true)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not complete sign-in. Please try again.')
    } finally { setBusy(false) }
  }

  return (
    <div className="relative grid min-h-[100svh] place-items-center bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_48%,color-mix(in_srgb,var(--color-blush)_70%,transparent)_100%)] px-5 py-10">
      <form onSubmit={submit} className="paper-surface w-full max-w-md rounded-[2rem] p-6 text-center shadow-lifted sm:p-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-blush-soft text-dusty-rose-ink ring-1 ring-blush"><Mail size={28} /></span>
        <p className="type-eyebrow mt-6 text-dusty-rose-ink">secure cloud access</p>
        <h1 className="type-title mt-3 text-3xl text-plum">Sign in with email</h1>
        <p className="type-body mt-3 text-sm text-plum-soft">We'll send you a one-time code. No password is needed.</p>
        <div className="mt-7 text-left">
          <label className="block text-xs font-medium text-plum-soft" htmlFor="otp-email">Email address</label>
          <input id="otp-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={sent} placeholder="you@example.com" className="mt-2 w-full rounded-xl bg-cream/90 px-3 py-3 text-sm text-plum ring-1 ring-rose-gold/25 focus:outline-none focus:ring-2 focus:ring-dusty-rose disabled:opacity-70" />
          {sent && <>
            <label className="mt-4 block text-xs font-medium text-plum-soft" htmlFor="otp-code">One-time code</label>
            <input id="otp-code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 8))} placeholder="Enter the code from your email" className="mt-2 w-full rounded-xl bg-cream/90 px-3 py-3 text-center text-lg tracking-[0.25em] text-plum ring-1 ring-rose-gold/25 focus:outline-none focus:ring-2 focus:ring-dusty-rose" />
          </>}
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-blush-soft px-3 py-2 text-sm text-plum-soft">{error}</p>}
        {message && <p role="status" className="mt-4 rounded-xl bg-blush-soft px-3 py-2 text-sm text-plum-soft">{message}</p>}
        <Button type="submit" size="lg" fullWidth className="mt-5 justify-center" disabled={busy || (sent && code.length < 6)} icon={<ShieldCheck size={17} />}>
          {busy ? 'Please wait…' : sent ? 'Verify and sign in' : 'Send one-time code'}
        </Button>
        {sent && <button type="button" onClick={() => { setSent(false); setCode(''); setMessage(null); setError(null) }} className="mt-4 text-xs text-plum-soft underline">Use a different email</button>}
      </form>
    </div>
  )
}
