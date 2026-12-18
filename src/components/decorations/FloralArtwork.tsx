import { useId } from 'react'
import { cn } from '@/lib/cn'

interface ArtworkProps {
  className?: string
}

interface RoseProps {
  x: number
  y: number
  scale?: number
  rotate?: number
  petalFill: string
  innerFill: string
}

function Rose({ x, y, scale = 1, rotate = 0, petalFill, innerFill }: RoseProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0C-27-7-36-32-18-46C-8-54 8-51 15-40C27-49 46-37 42-19C57-12 53 12 34 19C29 37 7 41-4 28C-21 38-39 24-32 7C-43 1-39-17-21-19C-15-4-7 3 0 0Z"
        fill={petalFill}
        stroke="#C77D98"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      <path
        d="M-19-25C-9-36 8-35 15-24C25-30 34-20 29-10C38-3 31 12 18 12C13 23-3 25-9 15C-21 19-30 7-23-3C-30-9-27-20-19-25Z"
        fill={innerFill}
      />
      <path
        d="M-11-14C-4-22 9-20 12-11M10 1C3-5-7-3-10 5M-3 12C4 9 10 12 12 18"
        fill="none"
        stroke="#954A67"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="2.4" fill="#B88B76" opacity="0.65" />
    </g>
  )
}

interface LeafProps {
  x: number
  y: number
  rotate?: number
  scale?: number
  fill: string
}

function Leaf({ x, y, rotate = 0, scale = 1, fill }: LeafProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0C13-18 37-22 52-9C39 10 15 14 0 0Z"
        fill={fill}
        stroke="#A8796A"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      <path
        d="M3 0C18-4 34-7 48-9"
        fill="none"
        stroke="#7F5746"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  )
}

function Heart({ x, y, scale = 1, fill, opacity = 1 }: {
  x: number
  y: number
  scale?: number
  fill: string
  opacity?: number
}) {
  return (
    <path
      d="M0 5C-18-6-20-22-10-27C-4-30 2-27 5-21C8-27 15-29 21-25C30-18 24-2 0 5Z"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill={fill}
      opacity={opacity}
    />
  )
}

/**
 * Original SVG floral artwork for the welcome scene — no external assets.
 */
export function WelcomeFloralScene({ className }: ArtworkProps) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')

  const petal = `url(#${uid}-petal)`
  const petalDeep = `url(#${uid}-petal-deep)`
  const leaf = `url(#${uid}-leaf)`
  const stem = `url(#${uid}-stem)`
  const halo = `url(#${uid}-halo)`

  return (
    <svg
      viewBox="0 0 620 780"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-halo`} cx="50%" cy="44%" r="58%">
          <stop offset="0%" stopColor="#FFF8F1" stopOpacity="0.98" />
          <stop offset="58%" stopColor="#FFF8F1" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFF8F1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-petal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF8F1" />
          <stop offset="55%" stopColor="#F8DCE8" />
          <stop offset="100%" stopColor="#E9A8BF" />
        </linearGradient>
        <linearGradient id={`${uid}-petal-deep`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F8DCE8" />
          <stop offset="60%" stopColor="#E9A8BF" />
          <stop offset="100%" stopColor="#C77D98" />
        </linearGradient>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D9C9B8" />
          <stop offset="100%" stopColor="#A9B8A3" />
        </linearGradient>
        <linearGradient id={`${uid}-stem`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B88B76" />
          <stop offset="100%" stopColor="#954A67" />
        </linearGradient>
        <filter id={`${uid}-soft-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Luminous centre and delicate orbit rings */}
      <ellipse cx="310" cy="386" rx="250" ry="292" fill={halo} />
      <circle
        cx="310"
        cy="386"
        r="222"
        fill="none"
        stroke="#B88B76"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeDasharray="2 11"
      />
      <circle
        cx="310"
        cy="386"
        r="188"
        fill="none"
        stroke="#E9A8BF"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      <circle
        cx="310"
        cy="386"
        r="164"
        fill="#FFF8F1"
        fillOpacity="0.22"
        filter={`url(#${uid}-soft-glow)`}
      />

      {/* Upper-left floral spray */}
      <g className="animate-float">
        <path
          d="M58 92C126 126 168 178 206 246C232 292 258 314 310 330"
          fill="none"
          stroke={stem}
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M120 120C142 142 150 168 150 196"
          fill="none"
          stroke={stem}
          strokeOpacity="0.4"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M180 204C204 218 224 234 236 258"
          fill="none"
          stroke={stem}
          strokeOpacity="0.4"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <Leaf x={112} y={126} rotate={-18} scale={1.05} fill={leaf} />
        <Leaf x={164} y={182} rotate={34} scale={0.85} fill={leaf} />
        <Leaf x={204} y={228} rotate={-30} scale={0.9} fill={leaf} />
        <Leaf x={246} y={282} rotate={26} scale={0.75} fill={leaf} />
        <Rose x={96} y={82} scale={1.25} rotate={-12} petalFill={petal} innerFill={petalDeep} />
        <Rose x={188} y={206} scale={0.92} rotate={16} petalFill={petalDeep} innerFill={petal} />
        <Rose x={266} y={300} scale={0.72} rotate={-8} petalFill={petal} innerFill={petalDeep} />
        <Heart x={228} y={132} scale={0.5} fill="#C77D98" opacity={0.55} />
        <Heart x={142} y={262} scale={0.38} fill="#E9A8BF" opacity={0.7} />
      </g>

      {/* Lower-right floral spray, mirrored for balance */}
      <g className="animate-float" style={{ animationDelay: '1.8s' }}>
        <g transform="rotate(180 310 390)">
          <path
            d="M74 104C136 138 176 190 214 256C240 302 266 322 318 338"
            fill="none"
            stroke={stem}
            strokeOpacity="0.5"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M132 138C154 160 162 186 162 214"
            fill="none"
            stroke={stem}
            strokeOpacity="0.38"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <Leaf x={122} y={140} rotate={-20} scale={0.98} fill={leaf} />
          <Leaf x={176} y={198} rotate={30} scale={0.82} fill={leaf} />
          <Leaf x={218} y={246} rotate={-28} scale={0.86} fill={leaf} />
          <Rose x={104} y={94} scale={1.15} rotate={10} petalFill={petalDeep} innerFill={petal} />
          <Rose x={196} y={216} scale={0.88} rotate={-14} petalFill={petal} innerFill={petalDeep} />
          <Heart x={244} y={150} scale={0.45} fill="#B88B76" opacity={0.5} />
        </g>
      </g>

      {/* Small scattered hearts and light points */}
      <Heart x={446} y={202} scale={0.58} fill="#E9A8BF" opacity={0.55} />
      <Heart x={170} y={520} scale={0.44} fill="#C77D98" opacity={0.5} />
      <Heart x={474} y={548} scale={0.36} fill="#B88B76" opacity={0.6} />
      <Heart x={306} y={140} scale={0.3} fill="#E9A8BF" opacity={0.65} />
      <circle cx="432" cy="316" r="2" fill="#B88B76" opacity="0.55" />
      <circle cx="512" cy="404" r="1.6" fill="#C77D98" opacity="0.5" />
      <circle cx="128" cy="414" r="1.8" fill="#B88B76" opacity="0.5" />
      <circle cx="388" cy="624" r="2" fill="#E9A8BF" opacity="0.6" />
    </svg>
  )
}

/** A lighter floral accent for the Home World corners. */
export function FloralCorner({ className }: ArtworkProps) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const petal = `url(#${uid}-petal)`
  const leaf = `url(#${uid}-leaf)`

  return (
    <svg
      viewBox="0 0 240 240"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-petal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF8F1" />
          <stop offset="60%" stopColor="#F8DCE8" />
          <stop offset="100%" stopColor="#E9A8BF" />
        </linearGradient>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D9C9B8" />
          <stop offset="100%" stopColor="#A9B8A3" />
        </linearGradient>
      </defs>
      <path
        d="M12 12C74 42 112 88 144 152"
        fill="none"
        stroke="#B88B76"
        strokeOpacity="0.45"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Leaf x={48} y={38} rotate={-14} scale={0.8} fill={leaf} />
      <Leaf x={92} y={86} rotate={28} scale={0.7} fill={leaf} />
      <Rose x={44} y={36} scale={0.9} rotate={-10} petalFill={petal} innerFill="#F8DCE8" />
      <Heart x={128} y={68} scale={0.4} fill="#E9A8BF" opacity={0.55} />
    </svg>
  )
}
