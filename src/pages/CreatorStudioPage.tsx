import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, Copy, Eye, ImagePlus, LetterText, Plus, RefreshCw, Save, Sparkles, Trash2, Upload } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { fadeUp, stagger } from '@/lib/motion'
import { cn } from '@/lib/cn'
import {
  getDraft,
  resetDraft,
  saveDraft,
  setActiveAdventure,
  publishAdventure,
  uploadAdventureImage,
  regenerateCodeForAdventure,
  type AdventureContent,
} from '@/lib/adventure'
import { compressImageFile } from '@/game/personal'
import { EmailOtpGate } from '@/components/auth/EmailOtpGate'
import { isSupabaseConfigured } from '@/lib/supabase'

interface Props {
  onBack: () => void
}

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

const steps: Array<{ id: Step; label: string }> = [
  { id: 1, label: 'Names' },
  { id: 2, label: 'Mode' },
  { id: 3, label: 'Photos' },
  { id: 4, label: 'Letters' },
  { id: 5, label: 'Memories' },
  { id: 6, label: 'Final surprise' },
  { id: 7, label: 'Preview' },
  { id: 8, label: 'Publish' },
]

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-plum-soft">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('w-full rounded-xl bg-cream/90 px-3 py-2.5 text-sm text-plum ring-1 ring-rose-gold/25 placeholder:text-plum-muted focus:outline-none focus:ring-2 focus:ring-dusty-rose', props.className)} />
}
function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn('w-full rounded-xl bg-cream/90 px-3 py-2.5 text-sm text-plum ring-1 ring-rose-gold/25 placeholder:text-plum-muted focus:outline-none focus:ring-2 focus:ring-dusty-rose', props.className)} />
}

export function CreatorStudioPage({ onBack }: Props) {
  const [draft, setDraft] = useState<AdventureContent>(() => getDraft())
  const [step, setStep] = useState<Step>(1)
  const [useDefaults, setUseDefaults] = useState<'all' | 'selected' | 'custom'>('all')
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [publishedCode, setPublishedCode] = useState<string | null>(null)

  const canPublish = draft.people.recipientName.trim().length > 0 && draft.meta.title.trim().length > 0

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        saveDraft(draft)
      } catch {
        setStatus('This draft is too large for this device storage. Remove a few large photos and save again.')
      }
    }, 650)
    return () => window.clearTimeout(timer)
  }, [draft])

  function update(mutator: (d: AdventureContent) => AdventureContent) {
    setDraft((d) => mutator(d))
  }

  function save(message = 'Draft saved.') {
    const next = { ...draft, meta: { ...draft.meta, updatedAt: Date.now(), status: 'draft' as const } }
    setDraft(next)
    saveDraft(next)
    setStatus(message)
  }

  // Save before Android opens the system picker, which may suspend this browser tab.
  function preparePhotoPicker() {
    try {
      saveDraft(draft)
    } catch {
      setStatus('Your current draft could not be saved before opening the gallery. Remove an older large photo and try again.')
    }
  }

  async function handleImage(file: File | undefined, onData: (photo: { src: string; storagePath?: string }) => void) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setStatus('Please choose an image file.')
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      setStatus('That image is too large to process. Choose an image under 20 MB.')
      return
    }
    setBusy(true)
    try {
      const dataUrl = await compressImageFile(file, 480)
      if (isSupabaseConfigured()) {
        const uploaded = await uploadAdventureImage(dataUrl)
        onData({ src: uploaded.signedUrl, storagePath: uploaded.storagePath })
        setStatus('Photo saved to your private cloud storage and added to the draft.')
      } else {
        onData({ src: dataUrl })
        setStatus('Photo added to your draft. It will save on this device until cloud storage is configured.')
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'The photo could not be added. Please try another image.')
    } finally {
      setBusy(false)
    }
  }

  function openPlayablePreview() {
    saveDraft(draft)
    setActiveAdventure(draft)
    window.location.hash = '#/home'
    window.location.reload()
  }

  async function handlePublish(regenerate = false) {
    if (!canPublish) {
      setStatus('Add a recipient name and adventure title before generating an invitation code.')
      return
    }
    setBusy(true)
    try {
      const result = regenerate
        ? await regenerateCodeForAdventure(draft)
        : await publishAdventure(draft)
      setDraft(result.adventure)
      setPublishedCode(result.code)
      setStatus(isSupabaseConfigured() ? 'Your cloud invitation is published. Share the code with the recipient.' : 'Invitation code generated locally. Add Supabase environment settings to enable cross-device sharing.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not generate the invitation code. Your draft is still saved.')
    } finally {
      setBusy(false)
    }
  }

  async function copyCode() {
    if (!publishedCode) return
    await navigator.clipboard?.writeText(publishedCode)
    setStatus('Invitation code copied.')
  }

  const shareLink = useMemo(() => {
    if (!publishedCode || typeof window === 'undefined') return ''
    const url = new URL(window.location.href)
    url.hash = '#/invite'
    url.searchParams.set('code', publishedCode)
    return url.toString()
  }, [publishedCode])

  async function copyLink() {
    if (!shareLink) return
    await navigator.clipboard?.writeText(shareLink)
    setStatus('Invitation link copied.')
  }

  return (
    <EmailOtpGate>
    <div className="creator-studio relative w-full min-w-0 min-h-[100svh] overflow-x-clip bg-[linear-gradient(165deg,var(--color-blush-soft)_0%,var(--color-cream)_48%,color-mix(in_srgb,var(--color-blush)_55%,transparent)_100%)] pb-28">
      <Container className="relative z-10 w-full min-w-0 pt-7 sm:pt-10">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream/80 px-4 text-sm font-medium text-plum ring-1 ring-rose-gold/20">
              <ArrowLeft size={17} aria-hidden="true" /> Back
            </button>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => save()} icon={<Save size={15} />}>Save draft</Button>
              <Button variant="ghost" size="sm" disabled icon={<Eye size={15} />}>Preview unavailable</Button>
            </div>
          </motion.div>

          <motion.header variants={fadeUp} className="mt-8 text-center">
            <p className="type-eyebrow text-dusty-rose-ink">creator mode</p>
            <h1 className="type-title mt-3 text-[clamp(2rem,6vw,3.4rem)] text-plum">Make a little world for someone special</h1>
            <p className="type-body mx-auto mt-4 max-w-2xl text-plum-soft">Use the beautiful default adventure, personalize a few moments, or make it fully yours. Your changes save automatically on this device.</p>
          </motion.header>

          <motion.div variants={fadeUp} className="mt-6 flex w-full min-w-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {steps.map((s) => (
              <button key={s.id} type="button" onClick={() => setStep(s.id)} className={cn('min-h-10 shrink-0 rounded-full px-4 text-xs font-medium ring-1 transition-colors', step === s.id ? 'bg-plum text-cream ring-plum' : 'bg-cream/80 text-plum-soft ring-rose-gold/20')}>
                {s.id}. {s.label}
              </button>
            ))}
          </motion.div>

          <motion.section variants={fadeUp} className="paper-surface mt-6 w-full min-w-0 rounded-[1.75rem] p-4 sm:p-7">
            {status && <p className="mb-4 rounded-xl bg-blush-soft px-3 py-2 text-sm text-plum-soft ring-1 ring-blush">{status}</p>}

            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name / nickname"><TextInput value={draft.people.creatorName} onChange={(e) => update((d) => ({ ...d, people: { ...d.people, creatorName: e.target.value } }))} placeholder="e.g. Alex" /></Field>
                <Field label="Recipient's name / nickname"><TextInput value={draft.people.recipientName} onChange={(e) => update((d) => ({ ...d, people: { ...d.people, recipientName: e.target.value } }))} placeholder="e.g. My Love" /></Field>
                <Field label="Adventure title"><TextInput value={draft.meta.title} onChange={(e) => update((d) => ({ ...d, meta: { ...d.meta, title: e.target.value } }))} placeholder="A Little World Made for You" /></Field>
                <Field label="Special date (optional)"><TextInput value={draft.meta.specialDate ?? ''} onChange={(e) => update((d) => ({ ...d, meta: { ...d.meta, specialDate: e.target.value } }))} placeholder="YYYY-MM-DD" /></Field>
                <div className="sm:col-span-2">
                  <Field label="Welcome message"><TextArea rows={4} value={draft.meta.welcomeMessage} onChange={(e) => update((d) => ({ ...d, meta: { ...d.meta, welcomeMessage: e.target.value } }))} placeholder="Write a warm welcome..." /></Field>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-3">
                {([
                  ['all', 'Use the complete default adventure', 'Default content is ready; secure publishing will be enabled after backend integration.'],
                  ['selected', 'Customize selected sections', 'Keep defaults, then change only the photos, letters, or memories you want.'],
                  ['custom', 'Build a fully personalized adventure', 'Edit names, photos, letters, memories and the final surprise.'],
                ] as const).map(([id, title, desc]) => (
                  <button key={id} type="button" onClick={() => setUseDefaults(id)} className={cn('rounded-2xl p-4 text-left ring-1 transition-colors', useDefaults === id ? 'bg-blush-soft ring-dusty-rose/40' : 'bg-cream/70 ring-rose-gold/15 hover:bg-blush-soft/60')}>
                    <div className="flex items-center gap-3">
                      <span className={cn('flex h-6 w-6 items-center justify-center rounded-full', useDefaults === id ? 'bg-plum text-cream' : 'bg-blush text-plum-soft')}>{useDefaults === id ? <Check size={14} /> : null}</span>
                      <span className="font-medium text-plum">{title}</span>
                    </div>
                    <p className="mt-2 pl-9 text-sm text-plum-soft">{desc}</p>
                  </button>
                ))}
                <p className="mt-2 text-sm text-plum-soft">Default content is always available. Skipping customization never breaks the game.</p>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-4">
                <p className="text-sm text-plum-soft">Upload photographs, or keep the default illustrated memories. Uploaded images are stored only in this device's draft for now. Cloud uploads will use the private Supabase Storage flow once it is connected.</p>
                {draft.photos.map((photo, index) => (
                  <div key={photo.id} className="grid gap-3 rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15 sm:grid-cols-[120px_1fr]">
                    <div className="overflow-hidden rounded-xl bg-blush-soft ring-1 ring-blush">
                      {photo.src ? <img src={photo.src} alt={photo.title} className="h-28 w-full object-cover" /> : <div className="flex h-28 items-center justify-center text-plum-muted"><ImagePlus size={24} /></div>}
                    </div>
                    <div className="grid gap-2">
                      <TextInput value={photo.title} onChange={(e) => update((d) => { const photos=[...d.photos]; photos[index]={...photo,title:e.target.value}; return {...d,photos}; })} placeholder="Photo title" />
                      <TextArea rows={2} value={photo.caption} onChange={(e) => update((d) => { const photos=[...d.photos]; photos[index]={...photo,caption:e.target.value}; return {...d,photos}; })} placeholder="Caption" />
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-blush-soft px-4 text-xs font-medium text-plum ring-1 ring-blush">
                          <Upload size={14} /> {busy ? 'Loading…' : 'Upload / replace'}
                          <input type="file" accept="image/*" className="sr-only" onClick={preparePhotoPicker} onChange={(e: ChangeEvent<HTMLInputElement>) => { const input = e.currentTarget; const file = input.files?.[0]; input.value = ''; void handleImage(file, (dataUrl) => update((d) => { const photos=[...d.photos]; const current = photos.findIndex((item) => item.id === photo.id); if (current < 0) return d; photos[current]={...photos[current],src:dataUrl.src,storagePath:dataUrl.storagePath,isDefault:false}; return {...d,photos}; })); }} />
                        </label>
                        <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-medium text-plum-soft ring-1 ring-rose-gold/20" onClick={() => update((d) => ({ ...d, photos: d.photos.filter((p) => p.id !== photo.id) }))}><Trash2 size={14} />Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blush-soft px-4 text-sm font-medium text-plum ring-1 ring-blush" onClick={() => update((d) => ({ ...d, photos: [...d.photos, { id: `photo-${Date.now()}`, title: 'A new photo', caption: 'Write a caption...', src: '' }] }))}><Plus size={16} />Add photo</button>
              </div>
            )}

            {step === 4 && (
              <div className="grid gap-4">
                <p className="text-sm text-plum-soft">Keep the default letters, edit them, or add your own. Default letters are gentle templates — make them personal in your own words.</p>
                {draft.letters.map((letter, index) => (
                  <details key={letter.id} className="rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15">
                    <summary className="cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blush-soft text-dusty-rose-ink"><LetterText size={18} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-plum">{letter.title}</p>
                          <p className="truncate text-xs text-plum-soft">{letter.preview}</p>
                        </div>
                      </div>
                    </summary>
                    <div className="mt-4 grid gap-2">
                      <TextInput value={letter.title} onChange={(e) => update((d) => { const letters=[...d.letters]; letters[index]={...letter,title:e.target.value}; return {...d,letters}; })} placeholder="Letter title" />
                      <TextInput value={letter.shortTitle} onChange={(e) => update((d) => { const letters=[...d.letters]; letters[index]={...letter,shortTitle:e.target.value}; return {...d,letters}; })} placeholder="Short title" />
                      <TextInput value={letter.preview} onChange={(e) => update((d) => { const letters=[...d.letters]; letters[index]={...letter,preview:e.target.value}; return {...d,letters}; })} placeholder="Preview line" />
                      <TextArea rows={6} value={letter.body.join('\n\n')} onChange={(e) => update((d) => { const letters=[...d.letters]; letters[index]={...letter,body:e.target.value.split(/\n\s*\n/).filter(Boolean)}; return {...d,letters}; })} placeholder="Write the letter body. Separate paragraphs with a blank line." />
                      <TextInput value={letter.closing} onChange={(e) => update((d) => { const letters=[...d.letters]; letters[index]={...letter,closing:e.target.value}; return {...d,letters}; })} placeholder="Closing" />
                      <TextInput value={letter.signature} onChange={(e) => update((d) => { const letters=[...d.letters]; letters[index]={...letter,signature:e.target.value}; return {...d,letters}; })} placeholder="Signature" />
                      <button type="button" className="mt-1 inline-flex min-h-10 items-center gap-2 self-start rounded-full px-4 text-xs font-medium text-plum-soft ring-1 ring-rose-gold/20" onClick={() => update((d) => ({ ...d, letters: d.letters.filter((l) => l.id !== letter.id) }))}><Trash2 size={14} />Remove letter</button>
                    </div>
                  </details>
                ))}
                <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blush-soft px-4 text-sm font-medium text-plum ring-1 ring-blush" onClick={() => update((d) => ({ ...d, letters: [...d.letters, { id: `letter-${Date.now()}`, title: 'A New Letter', shortTitle: 'New Letter', preview: 'A little note...', body: ['Write your letter here.'], closing: 'With love,', signature: d.people.creatorName || 'Me', isDefault: false }] }))}><Plus size={16} />Add letter</button>
              </div>
            )}

            {step === 5 && (
              <div className="grid gap-4">
                <p className="text-sm text-plum-soft">Memories appear in the scrapbook and can be discovered in the world. Keep defaults or make them your own.</p>
                {draft.memories.map((memory, index) => (
                  <div key={memory.id} className="rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <TextInput value={memory.title} onChange={(e) => update((d) => { const memories=[...d.memories]; memories[index]={...memory,title:e.target.value}; return {...d,memories}; })} placeholder="Memory title" />
                      <TextInput value={memory.date} onChange={(e) => update((d) => { const memories=[...d.memories]; memories[index]={...memory,date:e.target.value}; return {...d,memories}; })} placeholder="Date (YYYY-MM-DD)" />
                    </div>
                    <div className="mt-2 grid gap-2">
                      <TextInput value={memory.caption} onChange={(e) => update((d) => { const memories=[...d.memories]; memories[index]={...memory,caption:e.target.value}; return {...d,memories}; })} placeholder="Caption" />
                      <TextArea rows={3} value={memory.story} onChange={(e) => update((d) => { const memories=[...d.memories]; memories[index]={...memory,story:e.target.value}; return {...d,memories}; })} placeholder="Story" />
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-blush-soft px-4 text-xs font-medium text-plum ring-1 ring-blush">
                          <Upload size={14} /> {memory.image ? 'Replace photo' : 'Upload photo'}
                          <input type="file" accept="image/*" className="sr-only" onClick={preparePhotoPicker} onChange={(e: ChangeEvent<HTMLInputElement>) => { const input = e.currentTarget; const file = input.files?.[0]; input.value = ''; void handleImage(file, (dataUrl) => update((d) => { const memories=[...d.memories]; const current = memories.findIndex((item) => item.id === memory.id); if (current < 0) return d; memories[current]={...memories[current],image:dataUrl.src,storagePath:dataUrl.storagePath,imageAlt:memories[current].title,isDefault:false}; return {...d,memories}; })); }} />
                        </label>
                        <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-medium text-plum-soft ring-1 ring-rose-gold/20" onClick={() => update((d) => ({ ...d, memories: d.memories.filter((m) => m.id !== memory.id) }))}><Trash2 size={14} />Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blush-soft px-4 text-sm font-medium text-plum ring-1 ring-blush" onClick={() => update((d) => ({ ...d, memories: [...d.memories, { id: `memory-${Date.now()}`, title: 'A new memory', date: new Date().toISOString().slice(0, 10), caption: 'A little caption...', story: 'Write the story here.', imageAlt: 'A memory photo', isDefault: false }] }))}><Plus size={16} />Add memory</button>
              </div>
            )}

            {step === 6 && (
              <div className="grid gap-4">
                <section className="grid gap-3 rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-dusty-rose-ink">Adventure quests</p>
                    <p className="mt-1 text-sm text-plum-soft">Personalize the objectives and rewards shown in your adventure plan.</p>
                  </div>
                  {draft.quests.map((quest, index) => (
                    <div key={quest.id} className="grid gap-2 rounded-xl bg-white/55 p-3">
                      <TextInput value={quest.title} onChange={(e) => update((d) => { const quests=[...d.quests]; quests[index]={...quest,title:e.target.value}; return {...d,quests}; })} placeholder="Quest title" />
                      <TextArea rows={2} value={quest.description} onChange={(e) => update((d) => { const quests=[...d.quests]; quests[index]={...quest,description:e.target.value}; return {...d,quests}; })} placeholder="What should the recipient do?" />
                      <TextInput value={quest.reward} onChange={(e) => update((d) => { const quests=[...d.quests]; quests[index]={...quest,reward:e.target.value}; return {...d,quests}; })} placeholder="Reward / what unlocks" />
                      <button type="button" className="inline-flex min-h-9 items-center gap-2 self-start rounded-full px-3 text-xs text-plum-soft ring-1 ring-rose-gold/20" onClick={() => update((d) => ({ ...d, quests: d.quests.filter((item) => item.id !== quest.id) }))}><Trash2 size={13} />Remove quest</button>
                    </div>
                  ))}
                  <button type="button" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-blush-soft px-4 text-xs font-medium text-plum ring-1 ring-blush" onClick={() => update((d) => ({ ...d, quests: [...d.quests, { id: `quest-${Date.now()}`, title: 'A new little quest', description: 'Write an objective...', reward: 'A special reward', isDefault: false }] }))}><Plus size={14} />Add quest</button>
                </section>
                <p className="text-sm text-plum-soft">The final surprise opens after the adventure's unlock conditions are completed. You can personalize its words and photograph here.</p>
                <Field label="Final title"><TextInput value={draft.finalSurprise.title} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, title: e.target.value } }))} /></Field>
                <Field label="Final message"><TextArea rows={3} value={draft.finalSurprise.message} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, message: e.target.value } }))} /></Field>
                <Field label="Dedication (blank line separates paragraphs)"><TextArea rows={4} value={draft.finalSurprise.dedicationLines.join('\n\n')} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, dedicationLines: e.target.value.split(/\n\s*\n/).filter(Boolean) } }))} /></Field>
                <Field label="Dedication signature"><TextInput value={draft.finalSurprise.signature} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, signature: e.target.value } }))} /></Field>
                <div className="grid gap-3 rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15">
                  <p className="text-xs font-medium text-plum-soft">Final photograph (optional)</p>
                  {draft.finalSurprise.photoSrc ? <img src={draft.finalSurprise.photoSrc} alt={draft.finalSurprise.photoCaption} className="max-h-56 w-full rounded-xl object-cover" /> : <div className="flex h-40 items-center justify-center rounded-xl bg-blush-soft text-plum-muted"><ImagePlus size={28} /></div>}
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-blush-soft px-4 text-xs font-medium text-plum ring-1 ring-blush"><Upload size={14} />Upload final photo<input type="file" accept="image/*" className="sr-only" onClick={preparePhotoPicker} onChange={(e: ChangeEvent<HTMLInputElement>) => { const input = e.currentTarget; const file = input.files?.[0]; input.value = ''; void handleImage(file, (dataUrl) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, photoSrc: dataUrl.src, photoStoragePath: dataUrl.storagePath } }))); }} /></label>
                    {draft.finalSurprise.photoSrc && <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-medium text-plum-soft ring-1 ring-rose-gold/20" onClick={() => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, photoSrc: undefined } }))}><Trash2 size={14} />Remove</button>}
                  </div>
                  <TextInput value={draft.finalSurprise.photoCaption} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, photoCaption: e.target.value } }))} placeholder="Photo caption" />
                </div>
                <Field label="Final letter title"><TextInput value={draft.finalSurprise.letterTitle} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, letterTitle: e.target.value } }))} /></Field>
                <Field label="Final letter (blank line separates paragraphs)"><TextArea rows={5} value={draft.finalSurprise.letterParagraphs.join('\n\n')} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, letterParagraphs: e.target.value.split(/\n\s*\n/).filter(Boolean) } }))} /></Field>
                <Field label="Final letter signature"><TextInput value={draft.finalSurprise.letterSignature} onChange={(e) => update((d) => ({ ...d, finalSurprise: { ...d.finalSurprise, letterSignature: e.target.value } }))} /></Field>
              </div>
            )}

            {step === 7 && (
              <div className="grid gap-5">
                <div className="rounded-[1.5rem] bg-[linear-gradient(145deg,var(--color-blush-soft),var(--color-cream))] p-5 text-center ring-1 ring-rose-gold/20">
                  <p className="type-eyebrow text-dusty-rose-ink">your recipient's welcome</p>
                  <h2 className="type-title mt-3 text-3xl text-plum">{draft.meta.title || 'A Little World Made for You'}</h2>
                  <p className="mt-2 text-sm text-plum-soft">Welcome, {draft.people.recipientName || 'someone special'}!</p>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-plum-soft">{draft.meta.welcomeMessage}</p>
                  <p className="mt-4 text-xs text-plum-muted">A little world from {draft.people.creatorName || 'someone who cares'}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15">
                    <p className="text-xs font-semibold uppercase tracking-wider text-dusty-rose-ink">Photo collection · {draft.photos.length}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {draft.photos.slice(0, 4).map((photo) => (
                        <div key={photo.id} className="overflow-hidden rounded-xl bg-blush-soft">
                          {photo.src ? <img src={photo.src} alt={photo.title} className="h-24 w-full object-cover" /> : <div className="flex h-24 items-center justify-center text-xs text-plum-muted">No photo yet</div>}
                          <p className="truncate px-2 py-1.5 text-xs font-medium text-plum">{photo.title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15">
                    <p className="text-xs font-semibold uppercase tracking-wider text-dusty-rose-ink">Letters · {draft.letters.length}</p>
                    <div className="mt-3 grid gap-2">
                      {draft.letters.slice(0, 4).map((letter) => (
                        <div key={letter.id} className="rounded-xl bg-white/55 p-3">
                          <p className="text-sm font-medium text-plum">{letter.title}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-plum-soft">{letter.preview || letter.body[0] || 'A little note waiting to be written.'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15">
                  <p className="text-xs font-semibold uppercase tracking-wider text-dusty-rose-ink">Memory scrapbook · {draft.memories.length}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {draft.memories.slice(0, 4).map((memory) => (
                      <div key={memory.id} className="flex gap-3">
                        {memory.image ? <img src={memory.image} alt={memory.imageAlt} className="h-16 w-16 rounded-xl object-cover" /> : <div className="h-16 w-16 rounded-xl bg-blush-soft" />}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-plum">{memory.title}</p>
                          <p className="text-xs text-plum-muted">{memory.date}</p>
                          <p className="line-clamp-2 text-xs text-plum-soft">{memory.caption}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-blush-soft p-4 ring-1 ring-blush">
                  <p className="text-xs font-semibold uppercase tracking-wider text-dusty-rose-ink">Final surprise · creator-only preview</p>
                  <h3 className="type-heading mt-2 text-2xl text-plum">{draft.finalSurprise.title}</h3>
                  <p className="mt-2 text-sm text-plum-soft">{draft.finalSurprise.message}</p>
                  <p className="mt-2 text-xs text-plum-muted">This section stays hidden from recipients until the adventure unlocks it.</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-plum-muted">Preview updates as you edit. Changes auto-save on this device; cloud sync is a separate setup step.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => save('Preview is up to date. Draft saved on this device.')} icon={<Save size={15} />}>Save preview</Button>
                    <Button onClick={openPlayablePreview} icon={<Eye size={15} />}>Open playable world preview</Button>
                  </div>
                </div>
              </div>
            )}

            {step === 8 && (
              <div className="grid min-w-0 gap-4">
                <div className="rounded-2xl bg-cream/70 p-4 ring-1 ring-rose-gold/15 text-sm text-plum-soft">
                  <p><span className="font-medium text-plum">Status:</span> {publishedCode ? 'Invitation generated · local device' : 'Ready to generate a local invitation'}</p>
                  <p><span className="font-medium text-plum">Last saved:</span> {new Date(draft.meta.updatedAt).toLocaleString()}</p>
                  <p><span className="font-medium text-plum">Last published:</span> {draft.meta.publishedAt ? new Date(draft.meta.publishedAt).toLocaleString() : 'Not published yet'}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => void handlePublish(false)} disabled={busy || !canPublish} icon={<Sparkles size={16} />}>{busy ? 'Generating…' : 'Generate invitation code'}</Button>
                  <Button variant="secondary" onClick={() => void handlePublish(true)} disabled={busy || !publishedCode} icon={<RefreshCw size={16} />}>Generate replacement code</Button>
                  <Button variant="ghost" onClick={() => { if (window.confirm('Reset the draft to the default adventure? This does not delete published records in this demo.')) { setDraft(resetDraft()); setStatus('Draft reset to defaults.'); } }}>Reset draft</Button>
                </div>
                {publishedCode && (
                  <div className="rounded-2xl bg-blush-soft p-4 ring-1 ring-blush">
                    <p className="type-eyebrow text-dusty-rose-ink">invitation code</p>
                    <p className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[0.12em] text-plum">{publishedCode}</p>
                    <p className="mt-2 text-xs text-plum-soft">{isSupabaseConfigured() ? 'This invitation is stored securely in your cloud account. The recipient signs in with their email before redeeming it.' : 'This offline invitation can only be redeemed on this same device. Add Supabase environment settings to enable cross-device sharing.'}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="secondary" size="sm" onClick={() => void copyCode()} icon={<Copy size={14} />}>Copy code</Button>
                      <Button variant="ghost" size="sm" onClick={() => void copyLink()} icon={<Copy size={14} />}>Copy link</Button>
                    </div>
                  </div>
                )}
                {!canPublish && <p className="text-sm text-rose-700">Recipient name and adventure title are required before publishing.</p>}
              </div>
            )}

            <div className="mt-6 flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-rose-gold/15 pt-4">
              <Button variant="ghost" size="sm" onClick={() => setStep((s) => (s > 1 ? ((s - 1) as Step) : s))} disabled={step === 1}>Previous</Button>
              <p className="text-xs text-plum-muted">Step {step} of 8</p>
              <Button variant="secondary" size="sm" onClick={() => { if (step < 8) setStep((s) => ((s + 1) as Step)); else save(); }}>{step < 8 ? 'Next' : 'Save'}</Button>
            </div>
          </motion.section>
        </motion.div>
      </Container>
    </div>
    </EmailOtpGate>
  )
}
