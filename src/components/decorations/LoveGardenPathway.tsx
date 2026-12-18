import { useId } from 'react'
import { cn } from '@/lib/cn'

/** Winding magical pathway behind the collectible flowers. */
export function LoveGardenPathway({ className }: { className?: string }) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const trail = `url(#${uid}-trail)`

  return (
    <svg
      viewBox="0 0 900 820"
      preserveAspectRatio="none"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-trail`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8F1" />
          <stop offset="100%" stopColor="#F4DFD3" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF8F1" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FFF8F1" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="450" cy="410" rx="340" ry="380" fill={`url(#${uid}-glow)`} opacity="0.65" />

      <path
        d="M450 820C420 700 340 650 380 540C420 430 540 400 510 300C480 200 410 180 450 60"
        fill="none"
        stroke="#D9B8A6"
        strokeOpacity="0.28"
        strokeWidth="78"
        strokeLinecap="round"
      />
      <path
        d="M450 820C420 700 340 650 380 540C420 430 540 400 510 300C480 200 410 180 450 60"
        fill="none"
        stroke={trail}
        strokeWidth="58"
        strokeLinecap="round"
      />
      <path
        d="M450 820C420 700 340 650 380 540C420 430 540 400 510 300C480 200 410 180 450 60"
        fill="none"
        stroke="#C77D98"
        strokeOpacity="0.3"
        strokeWidth="1.6"
        strokeDasharray="2 12"
        strokeLinecap="round"
      />

      {[
        [430, 760], [388, 680], [372, 600], [395, 520], [436, 450],
        [486, 380], [516, 310], [500, 240], [466, 170], [450, 100],
      ].map(([x, y], index) => (
        <ellipse
          key={index}
          cx={x}
          cy={y}
          rx="7"
          ry="4"
          fill="#FFF8F1"
          opacity="0.75"
          transform={`rotate(${index % 2 ? -18 : 14} ${x} ${y})`}
        />
      ))}

      {[
        [180, 180], [710, 220], [240, 420], [680, 470], [190, 650], [720, 700],
        [330, 120], [590, 620], [120, 340], [790, 360],
      ].map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r={index % 2 ? 2.5 : 2}
          fill="#B88B76"
          className="animate-twinkle"
          style={{ animationDelay: `${index * 0.45}s` }}
          opacity="0.6"
        />
      ))}
    </svg>
  )
}
