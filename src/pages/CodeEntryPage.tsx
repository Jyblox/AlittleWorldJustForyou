import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, KeyRound, ShieldCheck, LockKeyhole } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { fadeUp, stagger } from '@/lib/motion'
import { formatCode, redeemInviteCode } from '@/lib/adventure'
import { EmailOtpGate } from '@/components/auth/EmailOtpGate'

interface Props {
  onBack: () => void
  onRedeemed: () => void
}

export function CodeEntryPage({ onBack, onRedeemed }: Props) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (busy || !code.trim()) return
    setBusy(true)
    setError(null)
    try {
      const result = await redeemInviteCode(code)
      if (!result.ok) {
        setError(result.message)
        return
      }
      onRedeemed()
    } catch {
      setError('The invitation could not be checked. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <EmailOtpGate>
    <div className="relative min-h-[100svh] overflow-hidden bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_48%,color-mix(in_srgb,var(--color-blush)_70%,transparent)_100%)] pb-20">
      <Container className="relative z-10 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible" className="mx-auto max-w-xl">
          <motion.button variants={fadeUp} type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/80 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20">
            <ArrowLeft size={17} aria-hidden="true" /> Back
          </motion.button>

          <motion.div variants={fadeUp} className="paper-surface mt-8 rounded-[2rem] p-6 text-center shadow-lifted sm:p-8">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-blush-soft text-dusty-rose-ink ring-1 ring-blush">
              <KeyRound size={30} aria-hidden="true" />
            </span>
            <p className="type-eyebrow mt-6 text-dusty-rose-ink">a special invitation</p>
            <h1 className="type-title mt-3 text-[clamp(2rem,6vw,3.2rem)] text-plum">I have an adventure code</h1>
            <p className="type-body mx-auto mt-4 max-w-md text-plum-soft">
              Enter the code you were given to unlock the little world someone made for you.
            </p>

            <div className="mx-auto mt-8 max-w-sm text-left">
              <label className="block text-xs font-medium text-plum-soft">Invitation code</label>
              <input
                value={code}
                onChange={(e) => setCode(formatCode(e.target.value))}
                placeholder="LOVE-XXXX-XXXX-XXXX"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className="mt-2 w-full rounded-2xl bg-cream/90 px-4 py-4 text-center font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-plum ring-1 ring-rose-gold/25 placeholder:text-plum-muted/50 focus:outline-none focus:ring-2 focus:ring-dusty-rose"
              />
              {error && (
                <p className="mt-3 rounded-xl bg-blush-soft px-3 py-2 text-sm text-plum-soft ring-1 ring-blush">
                  {error}
                </p>
              )}
              <Button
                size="lg"
                fullWidth
                className="mt-4 justify-center"
                onClick={submit}
                disabled={busy || code.replace(/[^A-Z0-9]/gi, '').length < 12}
                icon={<LockKeyhole size={18} />}
              >
                {busy ? 'Checking invitation…' : 'Unlock my adventure'}
              </Button>
            </div>

            <p className="mt-6 flex items-center justify-center gap-2 text-[11px] text-plum-muted">
              <ShieldCheck size={13} aria-hidden="true" />
              Your email sign-in protects cloud invitations. Offline invitations remain available when cloud access is not configured.
            </p>
          </motion.div>
        </motion.div>
      </Container>
    </div>
    </EmailOtpGate>
  )
}
