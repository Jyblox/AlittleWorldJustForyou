export interface AuthSession {
  access_token: string
  refresh_token: string
  expires_at?: number
  expires_in?: number
  user?: { id: string; email?: string }
}

const SESSION_KEY = 'a-little-world:supabase-session'
const OAUTH_ROUTE_KEY = 'a-little-world:oauth-return-route'
const projectUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const publicKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export function isSupabaseConfigured() {
  return Boolean(projectUrl && publicKey)
}

function readSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) as AuthSession : null
  } catch {
    return null
  }
}

function saveSession(session: AuthSession | null) {
  if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  else window.localStorage.removeItem(SESSION_KEY)
}

/** Starts Supabase-hosted Google OAuth and remembers the current hash-router route. */
export async function startGoogleSignIn() {
  if (!isSupabaseConfigured()) throw new Error('Google sign-in is not configured yet.')
  window.localStorage.setItem(OAUTH_ROUTE_KEY, window.location.hash || '#/')
  const { Capacitor } = await import('@capacitor/core')
  const isNative = Capacitor.isNativePlatform()
  // Native OAuth returns to a tiny hosted hand-off page first. It forwards the
  // Supabase token fragment into the Android app and also provides a manual button.
  const redirectTo = isNative
    ? 'https://alittle-world-just-foryou-tx3i-git-backend-supabas-509154-twam5.vercel.app/auth/callback/'
    : window.location.origin + window.location.pathname + window.location.search
  const url = new URL(`${projectUrl}/auth/v1/authorize`)
  url.searchParams.set('provider', 'google')
  url.searchParams.set('redirect_to', redirectTo)
  if (isNative) {
    const { Browser } = await import('@capacitor/browser')
    await Browser.open({ url: url.toString() })
  } else {
    window.location.assign(url.toString())
  }
}

/** Reads an OAuth callback from either the browser URL or an Android app link. */
export function consumeOAuthCallback(callbackUrl?: string): boolean {
  const hash = callbackUrl ? new URL(callbackUrl).hash : window.location.hash
  if (!hash || !hash.includes('access_token=')) return false
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')
  if (!accessToken || !refreshToken) return false
  const expiresIn = Number(params.get('expires_in') || 3600)
  const session: AuthSession = {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: expiresIn,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
  }
  saveSession(session)
  const route = window.localStorage.getItem(OAUTH_ROUTE_KEY) || '#/'
  window.localStorage.removeItem(OAUTH_ROUTE_KEY)
  if (!callbackUrl) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search + route)
  } else {
    window.history.replaceState(null, '', window.location.pathname + window.location.search + route)
  }
  return true
}

async function authRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
  if (!isSupabaseConfigured()) throw new Error('Cloud sign-in is not configured yet.')
  const response = await fetch(`${projectUrl}/auth/v1/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: publicKey! },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => ({})) as Record<string, unknown>
  if (!response.ok) {
    const message = typeof result.msg === 'string' ? result.msg
      : typeof result.message === 'string' ? result.message
      : typeof result.error_description === 'string' ? result.error_description
      : 'The sign-in request failed. Please try again.'
    throw new Error(message)
  }
  return result as T
}

export async function sendEmailOtp(email: string) {
  await authRequest('otp', { email: email.trim(), create_user: true })
}

export async function verifyEmailOtp(email: string, token: string) {
  const result = await authRequest<AuthSession>('verify', {
    email: email.trim(),
    token: token.trim(),
    type: 'email',
  })
  if (!result.access_token || !result.refresh_token) {
    throw new Error('The code was accepted but no session was returned. Please request a new code.')
  }
  const session = {
    ...result,
    expires_at: result.expires_at ?? Math.floor(Date.now() / 1000) + (result.expires_in ?? 3600),
  }
  saveSession(session)
  return session
}

export async function getAccessToken(): Promise<string | null> {
  const session = readSession()
  if (!session) return null
  if ((session.expires_at ?? 0) > Math.floor(Date.now() / 1000) + 60) return session.access_token

  try {
    const refreshed = await authRequest<AuthSession>('token?grant_type=refresh_token', {
      refresh_token: session.refresh_token,
    })
    const next = {
      ...refreshed,
      expires_at: refreshed.expires_at ?? Math.floor(Date.now() / 1000) + (refreshed.expires_in ?? 3600),
    }
    saveSession(next)
    return next.access_token
  } catch {
    saveSession(null)
    return null
  }
}

export function hasStoredSession() {
  return Boolean(readSession()?.refresh_token)
}

export function getSupabaseConfig() {
  if (!isSupabaseConfigured()) throw new Error('Cloud publishing is not configured. Add the Supabase URL and public anon key to the app environment.')
  return { url: projectUrl!, publicKey: publicKey! }
}
