import { useState } from 'react'
import { motion } from 'framer-motion'
import { Flower2, Heart, Moon, Sparkles, Star, Sun, Leaf, Gift } from 'lucide-react'

const faces = [
  { Icon: Heart, color: '#e9a8bf' },
  { Icon: Flower2, color: '#c9b6e8' },
  { Icon: Star, color: '#f6d7a7' },
  { Icon: Sparkles, color: '#9dcddb' },
  { Icon: Moon, color: '#b7a7d8' },
  { Icon: Sun, color: '#f0c48f' },
  { Icon: Leaf, color: '#9fc5a0' },
  { Icon: Gift, color: '#d8b294' },
]

interface Card {
  id: number
  face: number
  flipped: boolean
  matched: boolean
}

function createDeck(): Card[] {
  const cards = faces.flatMap((_, face) => [
    { face, uid: `${face}-a` },
    { face, uid: `${face}-b` },
  ])
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards.map((card, id) => ({ ...card, id, flipped: false, matched: false }))
}

interface Props {
  onWin: () => void
}

/** Sixteen cards, eight pairs, real flip-and-match logic. */
export function MemoryMatch({ onWin }: Props) {
  const [deck, setDeck] = useState<Card[]>(createDeck)
  const [picked, setPicked] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  function choose(id: number) {
    if (locked || done) return
    const card = deck[id]
    if (!card || card.flipped || card.matched) return

    const opened = deck.map((item) => (item.id === id ? { ...item, flipped: true } : item))
    setDeck(opened)
    const choice = [...picked, id]
    setPicked(choice)
    if (choice.length < 2) return

    setMoves((count) => count + 1)
    setLocked(true)
    const [first, second] = choice
    if (opened[first].face === opened[second].face) {
      const matched = opened.map((item) =>
        item.id === first || item.id === second ? { ...item, matched: true } : item,
      )
      setDeck(matched)
      setPicked([])
      setLocked(false)
      if (matched.every((item) => item.matched)) {
        setDone(true)
        onWin()
      }
      return
    }

    window.setTimeout(() => {
      setDeck((current) =>
        current.map((item) =>
          item.id === first || item.id === second ? { ...item, flipped: false } : item,
        ),
      )
      setPicked([])
      setLocked(false)
    }, 780)
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 flex items-center justify-between text-xs text-plum-soft">
        <span>{moves} turns</span>
        <span>{deck.filter((card) => card.matched).length / 2} / 8 pairs</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {deck.map((card) => {
          const face = faces[card.face]
          const Icon = face.Icon
          const visible = card.flipped || card.matched
          return (
            <motion.button
              key={card.id}
              type="button"
              aria-label={visible ? 'Matched card' : 'Hidden card'}
              onClick={() => choose(card.id)}
              whileTap={{ scale: 0.92 }}
              className={`relative flex aspect-square items-center justify-center rounded-2xl text-2xl shadow-soft ring-1 transition-colors ${
                card.matched
                  ? 'bg-blush ring-rose'
                  : visible
                    ? 'bg-cream ring-rose-gold/30'
                    : 'bg-gradient-to-br from-rose to-dusty-rose text-cream ring-cream/40'
              }`}
              style={{ perspective: 600 }}
            >
              <motion.span
                initial={false}
                animate={{ rotateY: visible ? 0 : 180, opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.28 }}
                className="absolute"
                style={{ color: face.color }}
              >
                <Icon size={30} fill={card.face === 0 ? 'currentColor' : 'none'} aria-hidden="true" />
              </motion.span>
              {!visible && (
                <Heart size={20} className="text-cream/60" aria-hidden="true" />
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
