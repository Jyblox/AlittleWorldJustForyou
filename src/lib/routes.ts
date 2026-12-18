/** Hash-based routes keep Android/browser back behaviour working naturally. */
export const DESTINATION_IDS = [
  'garden',
  'memories',
  'games',
  'letters',
  'promise',
  'surprise',
] as const

export type DestinationId = (typeof DESTINATION_IDS)[number]
export type Screen =
  | 'gate'
  | 'create'
  | 'code'
  | 'recipient-welcome'
  | 'home'
  | 'settings'
  | DestinationId

export const HOME_HASH = '#/home'

export function hashFor(screen: Screen): string {
  if (screen === 'home') return HOME_HASH
  if (screen === 'gate') return '#/'
  return `#/${screen}`
}

export function routeFromHash(hash: string): Screen {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  if (path === '' || path === 'gate') return 'gate'
  if (path === 'create') return 'create'
  if (path === 'code' || path === 'invite') return 'code'
  if (path === 'recipient-welcome') return 'recipient-welcome'
  if (path === 'home') return 'home'
  if (path === 'settings') return 'settings'
  return DESTINATION_IDS.find((id) => id === path) ?? 'gate'
}

export function isDestination(value: string): value is DestinationId {
  return DESTINATION_IDS.some((id) => id === value)
}
