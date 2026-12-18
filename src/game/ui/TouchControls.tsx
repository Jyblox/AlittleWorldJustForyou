import { useRef, useSyncExternalStore } from 'react'
import { Hand } from 'lucide-react'
import { getHud, subscribeHud } from '../bridge'
import { requestInteract, setJoystick } from '../input'

/** Direct DOM transforms keep the joystick smooth without React renders. */
function VirtualJoystick() {
  const baseRef = useRef<HTMLDivElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const active = useRef(false)

  function update(clientX: number, clientY: number) {
    const base = baseRef.current
    const knob = knobRef.current
    if (!base || !knob) return
    const rect = base.getBoundingClientRect()
    const max = rect.width * 0.33
    let dx = clientX - (rect.left + rect.width / 2)
    let dy = clientY - (rect.top + rect.height / 2)
    const distance = Math.hypot(dx, dy)
    if (distance > max) {
      dx = (dx / distance) * max
      dy = (dy / distance) * max
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`
    setJoystick(dx / max, dy / max)
  }

  function release() {
    active.current = false
    if (knobRef.current) knobRef.current.style.transform = 'translate(0px, 0px)'
    setJoystick(0, 0)
  }

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Movement joystick"
      className="absolute bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] left-5 z-20 h-28 w-28 touch-none rounded-full border border-indigo-200/40 bg-[#1e1b3a]/45 shadow-soft backdrop-blur-sm sm:h-32 sm:w-32 sm:left-8"
      style={{ touchAction: 'none' }}
      onPointerDown={(event) => {
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        active.current = true
        update(event.clientX, event.clientY)
      }}
      onPointerMove={(event) => {
        if (!active.current) return
        event.preventDefault()
        update(event.clientX, event.clientY)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <span className="pointer-events-none absolute inset-2 rounded-full border border-dashed border-pink-200/30" />
      <div
        ref={knobRef}
        className="absolute left-1/2 top-1/2 -ml-6 -mt-6 h-12 w-12 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 shadow-lifted ring-2 ring-white/80"
        style={{ willChange: 'transform' }}
      >
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#251f47]">
          ♥
        </span>
      </div>
    </div>
  )
}

/** Touch controls shown during play: virtual joystick + glowing interact button. */
export function TouchControls() {
  const hud = useSyncExternalStore(subscribeHud, getHud, getHud)
  const canInteract = Boolean(hud.prompt)

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="pointer-events-auto">
        <VirtualJoystick />
      </div>
      <button
        type="button"
        aria-label="Interact"
        onPointerDown={(event) => {
          event.preventDefault()
          requestInteract()
        }}
        className={`pointer-events-auto absolute bottom-[calc(env(safe-area-inset-bottom)+1.75rem)] right-5 z-20 flex h-20 w-20 touch-none flex-col items-center justify-center gap-0.5 rounded-full text-white shadow-lifted ring-2 transition-transform active:scale-90 sm:right-8 sm:h-24 sm:w-24 ${
          canInteract
            ? 'scale-105 bg-gradient-to-br from-pink-400 to-purple-500 ring-pink-200'
            : 'bg-gradient-to-br from-[#6d44a6]/85 to-[#3d2b6b]/90 ring-indigo-200/60'
        }`}
        style={{ touchAction: 'none' }}
      >
        <Hand size={23} aria-hidden="true" />
        <span className="text-[10px] font-semibold tracking-wide">
          {canInteract ? 'OPEN · E' : 'E · TAP'}
        </span>
      </button>
    </div>
  )
}
