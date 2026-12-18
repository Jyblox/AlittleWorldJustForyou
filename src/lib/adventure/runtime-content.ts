export interface RuntimeAdventureContent {
  finalSurprise?: {
    eyebrow: string; title: string; message: string; dedicationLines: string[];
    signature: string; photoSrc?: string; photoCaption: string; letterTitle: string;
    letterParagraphs: string[]; letterSignature: string; endingTitle: string;
    endingLines: string[]; keepsake: string;
  }
  photos?: Array<{ id: string; title: string; caption: string; src: string; isDefault?: boolean }>
  letters?: Array<{
    id: string; title: string; shortTitle: string; preview: string;
    body: string[]; closing: string; signature: string;
  }>
  memories?: Array<{
    id: string; title: string; date: string; caption: string; story: string;
    image?: string; imageAlt: string;
  }>
}

const ACTIVE_ADVENTURE_KEY = 'a-little-world:active-adventure'

/** Read the active adventure snapshot without importing defaults (avoids a module cycle). */
export function getRuntimeAdventureContent(): RuntimeAdventureContent | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(ACTIVE_ADVENTURE_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object') return null
    return value as RuntimeAdventureContent
  } catch {
    return null
  }
}
