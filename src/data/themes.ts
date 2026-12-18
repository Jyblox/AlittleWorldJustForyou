import type { ThemeId } from '@/lib/storage'

export interface ThemeOption {
  id: ThemeId
  name: string
  tagline: string
  swatches: [string, string, string]
}

export const themeOptions: ThemeOption[] = [
  {
    id: 'blush',
    name: 'Blush Romance',
    tagline: 'soft pinks and warm cream',
    swatches: ['#F8DCE8', '#E9A8BF', '#FFF8F1'],
  },
  {
    id: 'midnight',
    name: 'Midnight Love',
    tagline: 'deep plum and quiet starlight',
    swatches: ['#241A2C', '#493344', '#F4EAF2'],
  },
  {
    id: 'lavender',
    name: 'Lavender Dreams',
    tagline: 'dreamy lilac and pale skies',
    swatches: ['#EEE5FB', '#C3A8E0', '#FAF7FF'],
  },
  {
    id: 'vintage',
    name: 'Vintage Memories',
    tagline: 'aged paper and warm sepia',
    swatches: ['#F0E2CB', '#D8B294', '#FBF4E6'],
  },
]
