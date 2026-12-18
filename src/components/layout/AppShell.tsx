import type { ReactNode } from 'react'
import { BackgroundDecorations } from '@/components/decorations/BackgroundDecorations'

interface AppShellProps {
  children: ReactNode
}

/** Application frame: ambience, safe stacking and scroll container. */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="relative min-h-screen overflow-x-hidden text-plum">
      <BackgroundDecorations />
      <main className="relative z-10 flex min-h-screen flex-col">{children}</main>
    </div>
  )
}
