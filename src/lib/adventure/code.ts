/**
 * Invitation code utilities.
 *
 * SECURITY NOTE (important for real deployment):
 * - The plaintext code must be generated and verified by a trusted backend
 *   (Supabase Edge Function) and only a hash stored in the database.
 * - This local implementation hashes codes with SHA-256 for demo/offline use.
 * - Never expose a Supabase service-role key to the frontend.
 */

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no ambiguous 0/O/1/I

export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function formatCode(raw: string): string {
  const clean = normalizeCode(raw)
  const payload = (clean.startsWith('LOVE') ? clean.slice(4) : clean).slice(0, 12)
  const groups = payload.match(/.{1,4}/g) ?? []
  return groups.length > 0 ? `LOVE-${groups.join('-')}` : 'LOVE-'
}

export function generateInviteCode(): string {
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
  return `LOVE-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`
}

export async function hashInviteCode(code: string): Promise<string> {
  const normalized = normalizeCode(code)
  const data = new TextEncoder().encode(`awlmy:${normalized}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function codePrefix(code: string): string {
  const clean = normalizeCode(code)
  return `${clean.slice(0, 4)}…${clean.slice(-4)}`
}
