import { useId } from 'react'
import type { FlowerKind } from '@/data/flowers'
import { cn } from '@/lib/cn'

interface FlowerIllustrationProps {
  kind: FlowerKind
  className?: string
}

type PetalShape = 'round' | 'slim' | 'cup' | 'bell'
type Form = 'radial' | 'spike'

interface FlowerConfig {
  form: Form
  petals: number
  innerPetals?: number
  shape: PetalShape
  outer: string
  inner: string
  center: string
}

const CONFIG: Record<FlowerKind, FlowerConfig> = {
  rose: { form: 'radial', petals: 8, innerPetals: 5, shape: 'round', outer: '#F3B9CE', inner: '#E9A8BF', center: '#B88B76' },
  tulip: { form: 'radial', petals: 5, shape: 'cup', outer: '#F4C6AE', inner: '#E9A8BF', center: '#C98A67' },
  daisy: { form: 'radial', petals: 14, shape: 'slim', outer: '#FFFDF3', inner: '#F3E6B8', center: '#C9974F' },
  lily: { form: 'radial', petals: 6, shape: 'bell', outer: '#EDE4F7', inner: '#D4C1E7', center: '#9B7BB8' },
  lavender: { form: 'spike', petals: 9, shape: 'slim', outer: '#D8CDEA', inner: '#B9A9D6', center: '#8D79B2' },
  peony: { form: 'radial', petals: 10, innerPetals: 6, shape: 'round', outer: '#F6C9D9', inner: '#E9A8BF', center: '#C77D98' },
  blossom: { form: 'radial', petals: 5, shape: 'round', outer: '#FCE1EA', inner: '#F3BDD1', center: '#C77D98' },
  anemone: { form: 'radial', petals: 9, innerPetals: 7, shape: 'slim', outer: '#EFB8BC', inner: '#D98E9B', center: '#7F5746' },
  orchid: { form: 'radial', petals: 5, innerPetals: 3, shape: 'cup', outer: '#E8CCE1', inner: '#D2A9CB', center: '#A46F95' },
  hyacinth: { form: 'spike', petals: 11, shape: 'bell', outer: '#CFD9F0', inner: '#AEBEE3', center: '#7E93C3' },
  cosmos: { form: 'radial', petals: 8, shape: 'round', outer: '#F2C4BC', inner: '#E5A39D', center: '#B88B76' },
  bluebell: { form: 'spike', petals: 8, shape: 'bell', outer: '#C8D5EC', inner: '#A9BEE2', center: '#7891BF' },
}

function Petal({
  shape,
  fill,
  opacity,
}: {
  shape: PetalShape
  fill: string
  opacity?: number
}) {
  if (shape === 'slim') {
    return <ellipse cx="0" cy="-17" rx="5.5" ry="18" fill={fill} opacity={opacity} />
  }
  if (shape === 'cup') {
    return (
      <path
        d="M-9-5C-13-18-7-30 0-33C7-30 13-18 9-5C6-1-6-1-9-5Z"
        fill={fill}
        opacity={opacity}
      />
    )
  }
  if (shape === 'bell') {
    return (
      <path
        d="M-11-6C-12-22-6-33 0-35C6-33 12-22 11-6C7-2-7-2-11-6Z"
        fill={fill}
        opacity={opacity}
      />
    )
  }
  return <ellipse cx="0" cy="-17" rx="10" ry="16" fill={fill} opacity={opacity} />
}

/** Original, lightweight SVG flowers — one illustration per collection item. */
export function FlowerIllustration({ kind, className }: FlowerIllustrationProps) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const config = CONFIG[kind]
  const innerPetals = config.innerPetals

  return (
    <svg
      viewBox="-54 -52 108 116"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-petal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF8F1" />
          <stop offset="45%" stopColor={config.outer} />
          <stop offset="100%" stopColor={config.inner} />
        </linearGradient>
        <radialGradient id={`${uid}-center`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFF8F1" />
          <stop offset="100%" stopColor={config.center} />
        </radialGradient>
      </defs>

      {/* Stem and leaves */}
      <path
        d="M0 4C-2 22 4 38 0 58"
        fill="none"
        stroke="#8FA08A"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M-1 30C-18 22-26 30-28 42C-16 44-6 40-1 30Z"
        fill="#A9B8A3"
        opacity="0.8"
      />
      <path
        d="M2 42C15 32 25 38 28 50C17 52 7 49 2 42Z"
        fill="#BCC9B5"
        opacity="0.75"
      />

      {config.form === 'radial' ? (
        <g>
          {Array.from({ length: config.petals }, (_, index) => (
            <g
              key={index}
              transform={`rotate(${(360 / config.petals) * index})`}
            >
              <Petal shape={config.shape} fill={`url(#${uid}-petal)`} />
            </g>
          ))}
          {innerPetals
            ? Array.from({ length: innerPetals }, (_, index) => (
                <g
                  key={`inner-${index}`}
                  transform={`rotate(${(360 / innerPetals) * index + 22}) scale(0.62)`}
                >
                  <Petal shape={config.shape} fill={config.inner} opacity={0.9} />
                </g>
              ))
            : null}
          <circle cx="0" cy="0" r="6.5" fill={`url(#${uid}-center)`} />
          <circle cx="-1.5" cy="-1.5" r="1.4" fill="#FFF8F1" opacity="0.8" />
        </g>
      ) : (
        <g>
          {Array.from({ length: config.petals }, (_, index) => {
            const y = -38 + index * 4.4
            const side = index % 2 === 0 ? -1 : 1
            return (
              <g key={index} transform={`translate(${side * 6} ${y}) rotate(${side * 42}) scale(0.62)`}>
                <Petal shape={config.shape} fill={`url(#${uid}-petal)`} />
              </g>
            )
          })}
          <path
            d="M0 4C-2 -12 2 -30 0 -44"
            fill="none"
            stroke="#8FA08A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  )
}
