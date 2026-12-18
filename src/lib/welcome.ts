import { getState, updateState } from '@/lib/storage'

/** Welcome completion now lives in the versioned adventure record. */
export function hasCompletedWelcome(): boolean {
  if (typeof window === 'undefined') return false
  return getState().progress.welcomeCompleted
}

export function markWelcomeCompleted(): void {
  updateState((state) => ({
    ...state,
    progress: { ...state.progress, welcomeCompleted: true },
  }))
}

export function resetWelcome(): void {
  updateState((state) => ({
    ...state,
    progress: { ...state.progress, welcomeCompleted: false },
  }))
}
