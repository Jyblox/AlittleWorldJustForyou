import { useId } from 'react'
import { cn } from '@/lib/cn'

interface GardenBackdropProps {
  className?: string
}

/** Original illustrated garden map drawn locally as SVG. */
export function GardenBackdrop({ className }: GardenBackdropProps) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const sky = `url(#${uid}-sky)`
  const hill = `url(#${uid}-hill)`
  const pathGlow = `url(#${uid}-path)`

  return (
    <svg
      viewBox="0 0 1000 900"
      preserveAspectRatio="xMidYMid slice"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8DCE8" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#FFF8F1" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFF8F1" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`${uid}-hill`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3E4EC" />
          <stop offset="100%" stopColor="#EEDCCF" />
        </linearGradient>
        <linearGradient id={`${uid}-path`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8F1" />
          <stop offset="100%" stopColor="#F6E7DA" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF8F1" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFF8F1" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1000" height="900" fill={sky} />

      {/* Soft moon-like glow above the garden */}
      <circle cx="500" cy="190" r="210" fill={`url(#${uid}-glow)`} opacity="0.8" />
      <circle cx="500" cy="190" r="52" fill="#FFF8F1" opacity="0.55" />

      {/* Distant rolling hills */}
      <path
        d="M0 380C140 310 250 350 360 330C500 302 600 250 740 296C850 334 930 318 1000 288V900H0Z"
        fill={hill}
        opacity="0.75"
      />
      <path
        d="M0 470C160 400 280 450 420 420C560 390 660 350 800 398C900 434 950 420 1000 400V900H0Z"
        fill="#EAD9D1"
        opacity="0.62"
      />

      {/* The winding pathway */}
      <path
        d="M500 900C492 760 430 690 448 590C466 490 560 460 548 370C536 280 470 250 500 170"
        fill="none"
        stroke="#D9B8A6"
        strokeOpacity="0.35"
        strokeWidth="96"
        strokeLinecap="round"
      />
      <path
        d="M500 900C492 760 430 690 448 590C466 490 560 460 548 370C536 280 470 250 500 170"
        fill="none"
        stroke={pathGlow}
        strokeWidth="78"
        strokeLinecap="round"
      />
      <path
        d="M500 900C492 760 430 690 448 590C466 490 560 460 548 370C536 280 470 250 500 170"
        fill="none"
        stroke="#C77D98"
        strokeOpacity="0.32"
        strokeWidth="2"
        strokeDasharray="3 14"
        strokeLinecap="round"
      />

      {/* Little pavilion at the top of the path */}
      <g opacity="0.78">
        <path d="M462 190L500 152L538 190Z" fill="#C77D98" opacity="0.55" />
        <path d="M474 190H526V226H474Z" fill="#FFF8F1" opacity="0.75" />
        <path d="M486 226V204H514V226" fill="#B88B76" opacity="0.45" />
        <path d="M448 190H552" stroke="#B88B76" strokeOpacity="0.5" strokeWidth="3" />
      </g>

      {/* Stylised trees */}
      {[
        { x: 120, y: 470, s: 1 },
        { x: 830, y: 450, s: 1.1 },
        { x: 220, y: 720, s: 0.8 },
        { x: 780, y: 740, s: 0.9 },
      ].map((tree, index) => (
        <g key={index} transform={`translate(${tree.x} ${tree.y}) scale(${tree.s})`} opacity="0.82">
          <path d="M-8 0V-92H8V0Z" fill="#B88B76" opacity="0.45" />
          <circle cx="-24" cy="-96" r="40" fill="#D9C7B8" opacity="0.8" />
          <circle cx="20" cy="-110" r="46" fill="#E7D2D9" opacity="0.8" />
          <circle cx="48" cy="-86" r="34" fill="#D9C7B8" opacity="0.7" />
          <circle cx="-4" cy="-136" r="34" fill="#F3DFE7" opacity="0.75" />
        </g>
      ))}

      {/* Flower clusters along the path */}
      {[
        [386, 780], [612, 760], [406, 650], [596, 630], [470, 540],
        [568, 500], [426, 420], [580, 400], [466, 300], [548, 280],
      ].map(([x, y], index) => (
        <g key={index} transform={`translate(${x} ${y})`} opacity="0.8">
          <path d="M0 0V-14" stroke="#8FA08A" strokeWidth="2" />
          <circle cx="0" cy="-18" r="6" fill={index % 2 ? '#E9A8BF' : '#F8DCE8'} />
          <circle cx="-6" cy="-18" r="5" fill="#FFF8F1" opacity="0.7" />
          <circle cx="6" cy="-18" r="5" fill="#FFF8F1" opacity="0.7" />
          <circle cx="0" cy="-24" r="4" fill="#B88B76" opacity="0.5" />
        </g>
      ))}

      {/* Fireflies */}
      {[
        [300, 330], [690, 350], [250, 600], [720, 620], [390, 220], [640, 700],
      ].map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r={index % 2 ? 2.5 : 2}
          fill="#B88B76"
          className="animate-twinkle"
          style={{ animationDelay: `${index * 0.6}s` }}
          opacity="0.65"
        />
      ))}
    </svg>
  )
}
