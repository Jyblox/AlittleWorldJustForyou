import { useState, useSyncExternalStore, type ChangeEvent } from 'react'
import {
  Flower2,
  Gift,
  Images,
  Mail,
  MapPin,
  Plus,
  ScrollText,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { useAdventureState } from '@/hooks/useAdventureState'
import { cn } from '@/lib/cn'
import type { PersonalItemKind } from '@/lib/storage'
import { getHud, notifyWorldSync, setHud, subscribeHud } from '../bridge'
import {
  CURATED_SPOTS,
  addPersonalItem,
  compressImageFile,
  kindLabel,
  movePersonalItem,
  removePersonalItem,
} from '../personal'

const KIND_OPTIONS: Array<{
  kind: PersonalItemKind
  label: string
  icon: typeof Images
  placeholderTitle: string
  placeholderMessage: string
}> = [
  {
    kind: 'photo',
    label: 'Photo',
    icon: Images,
    placeholderTitle: 'A favorite photo of us',
    placeholderMessage: 'Write the story behind this photograph...',
  },
  {
    kind: 'letter',
    label: 'Letter',
    icon: Mail,
    placeholderTitle: 'A letter for you',
    placeholderMessage: 'Write a personal letter to tuck into the world...',
  },
  {
    kind: 'note',
    label: 'Hidden Note',
    icon: ScrollText,
    placeholderTitle: 'A tiny hidden message',
    placeholderMessage: 'Leave a sweet secret note to discover...',
  },
  {
    kind: 'memory',
    label: 'Memory',
    icon: Sparkles,
    placeholderTitle: 'A little memory',
    placeholderMessage: 'Describe a moment you want to keep here...',
  },
  {
    kind: 'flower',
    label: 'Flower',
    icon: Flower2,
    placeholderTitle: 'Midnight Blossom',
    placeholderMessage: 'Write a personalized message for this flower...',
  },
  {
    kind: 'gift',
    label: 'Gift',
    icon: Gift,
    placeholderTitle: 'A special gift',
    placeholderMessage: 'Describe your gift or leave a surprise note...',
  },
]

export function PersonalizeStudio() {
  const state = useAdventureState()
  const hud = useSyncExternalStore(subscribeHud, getHud, getHud)
  const area = state.world.area
  const spots = CURATED_SPOTS[area] ?? []

  const [kind, setKind] = useState<PersonalItemKind>('photo')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined)
  const [spotId, setSpotId] = useState<string>('here')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activeMeta = KIND_OPTIONS.find((item) => item.kind === kind) ?? KIND_OPTIONS[0]

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const dataUrl = await compressImageFile(file)
      setImageUrl(dataUrl)
    } catch {
      setError('Could not load that image. Please try another photo.')
    } finally {
      setUploading(false)
    }
  }

  function handlePlace() {
    const cleanTitle = title.trim() || activeMeta.placeholderTitle
    const cleanMessage = message.trim() || activeMeta.placeholderMessage
    if (kind === 'photo' && !imageUrl) {
      setError('Please upload a photograph first.')
      return
    }

    const chosenSpot = spots.find((s) => s.id === spotId)
    const x = chosenSpot ? chosenSpot.x : hud.playerX || 1340
    const y = chosenSpot ? chosenSpot.y : hud.playerY || 1030

    addPersonalItem({
      kind,
      area,
      x,
      y,
      title: cleanTitle,
      message: cleanMessage,
      imageUrl: kind === 'photo' || kind === 'memory' ? imageUrl : undefined,
      subtitle: subtitle.trim() || undefined,
    })

    notifyWorldSync()
    setTitle('')
    setMessage('')
    setSubtitle('')
    setImageUrl(undefined)
    setError(null)
    setHud({ toast: `Placed "${cleanTitle}" in ${hud.areaName}!` })
  }

  return (
    <div className="grid gap-5">
      <div className="rounded-2xl bg-blush-soft/70 p-4 ring-1 ring-blush">
        <p className="type-eyebrow text-[10px] text-dusty-rose-ink">
          Place personal keepsakes in {hud.areaName}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {KIND_OPTIONS.map((opt) => {
            const Icon = opt.icon
            const selected = opt.kind === kind
            return (
              <button
                key={opt.kind}
                type="button"
                onClick={() => {
                  setKind(opt.kind)
                  setError(null)
                }}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-medium ring-1 transition-colors',
                  selected
                    ? 'bg-plum text-cream ring-plum'
                    : 'bg-cream/80 text-plum-soft ring-rose-gold/20 hover:bg-blush',
                )}
              >
                <Icon size={15} aria-hidden="true" />
                {opt.label}
              </button>
            )
          })}
        </div>

        {(kind === 'photo' || kind === 'memory') && (
          <div className="mt-3">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-dusty-rose/60 bg-cream/80 px-3 py-3 text-xs font-medium text-plum hover:bg-cream">
              <Upload size={15} aria-hidden="true" />
              <span>
                {uploading
                  ? 'Preparing photograph...'
                  : imageUrl
                    ? 'Change uploaded photograph'
                    : kind === 'photo'
                      ? 'Upload a photograph from your device'
                      : 'Upload optional memory photograph'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {imageUrl && (
              <div className="mt-2 overflow-hidden rounded-xl bg-cream p-1.5 ring-1 ring-rose-gold/20">
                <img
                  src={imageUrl}
                  alt="Uploaded preview"
                  className="max-h-32 w-full rounded-lg object-cover"
                />
              </div>
            )}
          </div>
        )}

        <div className="mt-3 grid gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={activeMeta.placeholderTitle}
            className="w-full rounded-xl bg-cream/90 px-3 py-2.5 text-xs text-plum ring-1 ring-rose-gold/25 placeholder:text-plum-muted focus:outline-none focus:ring-2 focus:ring-dusty-rose"
          />
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={activeMeta.placeholderMessage}
            className="w-full rounded-xl bg-cream/90 px-3 py-2.5 text-xs text-plum ring-1 ring-rose-gold/25 placeholder:text-plum-muted focus:outline-none focus:ring-2 focus:ring-dusty-rose"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder={
              kind === 'letter'
                ? 'Signature (e.g. always yours)'
                : 'Optional date or little tag'
            }
            className="w-full rounded-xl bg-cream/90 px-3 py-2 text-xs text-plum ring-1 ring-rose-gold/25 placeholder:text-plum-muted focus:outline-none focus:ring-2 focus:ring-dusty-rose"
          />
        </div>

        <div className="mt-3">
          <label className="block text-[11px] font-medium text-plum-soft">
            Where should it appear?
          </label>
          <select
            value={spotId}
            onChange={(e) => setSpotId(e.target.value)}
            className="mt-1 w-full rounded-xl bg-cream/90 px-3 py-2.5 text-xs text-plum ring-1 ring-rose-gold/25 focus:outline-none focus:ring-2 focus:ring-dusty-rose"
          >
            <option value="here">
              Right where I am standing ({hud.playerX}, {hud.playerY})
            </option>
            {spots.map((spot) => (
              <option key={spot.id} value={spot.id}>
                {spot.label}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="mt-2 text-xs text-rose-700">{error}</p>}

        <button
          type="button"
          onClick={handlePlace}
          disabled={uploading}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose to-dusty-rose px-4 text-xs font-semibold text-cream shadow-soft transition-transform active:scale-95 disabled:opacity-60"
        >
          <Plus size={15} aria-hidden="true" />
          Place in the world
        </button>
      </div>

      <div>
        <p className="type-eyebrow text-[10px] text-dusty-rose-ink">
          Placed items ({state.world.personalItems.length})
        </p>
        {state.world.personalItems.length === 0 ? (
          <p className="mt-2 text-xs text-plum-soft">
            Nothing custom placed yet. Add a photo, letter, hidden note, memory,
            flower, or gift above and walk right up to it in the world!
          </p>
        ) : (
          <div className="mt-2 grid gap-2">
            {state.world.personalItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-2xl bg-cream/85 p-3 ring-1 ring-rose-gold/20"
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-blush"
                  />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blush-soft text-dusty-rose-ink">
                    <Sparkles size={16} aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-plum">
                    {item.title}
                  </p>
                  <p className="truncate text-[10px] text-plum-soft">
                    {kindLabel(item.kind)} · {item.area} ({item.x}, {item.y})
                  </p>
                </div>
                <button
                  type="button"
                  title="Move to current position"
                  aria-label={`Move ${item.title} here`}
                  onClick={() => {
                    movePersonalItem(item.id, area, {
                      x: hud.playerX || 1340,
                      y: hud.playerY || 1030,
                    })
                    notifyWorldSync()
                    setHud({ toast: `Moved "${item.title}" to your spot!` })
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush-soft text-plum hover:bg-blush"
                >
                  <MapPin size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title="Remove item"
                  aria-label={`Remove ${item.title}`}
                  onClick={() => {
                    removePersonalItem(item.id)
                    notifyWorldSync()
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush-soft text-dusty-rose-ink hover:bg-blush"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
