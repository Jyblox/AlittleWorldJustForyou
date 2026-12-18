import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Feather,
  Heart,
  Sparkles,
  Star,
  type LucideIcon,
} from 'lucide-react'
import { OrnamentalDivider } from '@/components/decorations/BackgroundDecorations'
import { Navigation, type NavLink } from '@/components/ui/Navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardEyebrow, CardText, CardTitle } from '@/components/ui/Card'
import { LoadingDots, PetalLoader, Skeleton } from '@/components/ui/Loading'
import { Modal } from '@/components/ui/Modal'
import { Container } from '@/components/ui/Container'
import { fadeUp, stagger } from '@/lib/motion'

const navLinks: NavLink[] = [
  { label: 'Overview', href: '#overview', icon: <Sparkles size={15} /> },
  { label: 'Palette', href: '#palette', icon: <Heart size={15} /> },
  { label: 'Pieces', href: '#pieces', icon: <Feather size={15} /> },
]

const palette = [
  { name: 'Blush pink', hex: '#F8DCE8', className: 'bg-blush', text: 'text-plum' },
  { name: 'Rose', hex: '#E9A8BF', className: 'bg-rose', text: 'text-plum' },
  { name: 'Cream', hex: '#FFF8F1', className: 'bg-cream', text: 'text-plum' },
  {
    name: 'Dusty rose',
    hex: '#C77D98',
    className: 'bg-dusty-rose',
    text: 'text-cream',
  },
  {
    name: 'Rose gold',
    hex: '#B88B76',
    className: 'bg-rose-gold',
    text: 'text-cream',
  },
  {
    name: 'Deep plum',
    hex: '#493344',
    className: 'bg-plum',
    text: 'text-cream',
  },
]

const features: Array<{
  icon: LucideIcon
  title: string
  text: string
}> = [
  {
    icon: Star,
    title: 'Gentle by design',
    text: 'Soft gradients, delicate shadows and slow transitions create a calm, romantic feel.',
  },
  {
    icon: Heart,
    title: 'Made for real hands',
    text: 'Generous touch targets, clear focus rings and considered contrast on every surface.',
  },
  {
    icon: Sparkles,
    title: 'Built to grow',
    text: 'Small, reusable pieces and shared tokens keep every future screen consistent.',
  },
]

/**
 * Design-system showcase only. This is not one of the application screens.
 */
export function DesignPreviewPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div id="top" className="flex flex-1 flex-col gap-12 pb-16 sm:gap-16">
      <Container>
        <Navigation
          brand={
            <>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush text-dusty-rose-ink ring-1 ring-rose/50">
                <Heart size={17} fill="currentColor" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline">A Little World</span>
            </>
          }
          links={navLinks}
          activeHref="#overview"
          action={
            <Button
              size="sm"
              variant="secondary"
              icon={<ArrowRight size={16} />}
              iconPosition="right"
              onClick={() => setIsModalOpen(true)}
            >
              Open a note
            </Button>
          }
        />
      </Container>

      <Container className="pt-6 sm:pt-10">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-4xl text-center"
        >
          <motion.p variants={fadeUp} className="type-eyebrow text-dusty-rose-ink">
            Design system · preview only
          </motion.p>
          <motion.h1 variants={fadeUp} className="type-display mt-5 text-plum">
            A dreamy little world,
            <span className="text-gradient block italic">made with care.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="type-body mx-auto mt-7 max-w-2xl text-plum-soft"
          >
            A premium visual language of blush, cream and plum — soft enough to
            feel personal, polished enough to feel timeless. These are the
            building blocks; the real pages come later.
          </motion.p>
          <motion.div
            variants={fadeUp}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <Button
              size="lg"
              icon={<Sparkles size={18} />}
              onClick={() => setIsModalOpen(true)}
            >
              See the details
            </Button>
            <a
              href="#palette"
              className="inline-flex min-h-14 items-center justify-center rounded-full border border-rose-gold/30 bg-cream/40 px-8 text-base font-medium text-plum transition-colors duration-300 hover:border-dusty-rose/50 hover:bg-blush-soft"
            >
              Explore the palette
            </a>
          </motion.div>
          <motion.p variants={fadeUp} className="type-letter mt-10">
            every small detail, a little love note
          </motion.p>
        </motion.div>
      </Container>

      <Container id="palette" className="scroll-mt-28">
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="type-eyebrow text-dusty-rose-ink">01 — the palette</p>
              <h2 className="type-title mt-2 text-plum">Colors that feel like a sigh</h2>
            </div>
            <p className="type-body max-w-md text-sm text-plum-soft">
              Deep plum anchors the text while blush and rose add warmth without
              overwhelming the page.
            </p>
          </div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
          >
            {palette.map((color) => (
              <motion.div
                key={color.hex}
                variants={fadeUp}
                className="overflow-hidden rounded-3xl bg-cream/70 p-3 ring-1 ring-rose-gold/15 shadow-soft"
              >
                <div
                  className={`flex aspect-square items-end rounded-2xl p-3 ${color.className} ${color.text}`}
                >
                  <span className="type-eyebrow opacity-80">{color.hex}</span>
                </div>
                <p className="mt-3 px-1 text-sm font-medium">{color.name}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>
      </Container>

      <Container id="pieces" className="scroll-mt-28">
        <section>
          <div className="mb-6">
            <p className="type-eyebrow text-dusty-rose-ink">02 — the pieces</p>
            <h2 className="type-title mt-2 text-plum">Reusable, refined components</h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card variant="glass" padding="lg">
              <CardEyebrow>Typography</CardEyebrow>
              <CardTitle>A voice that whispers</CardTitle>
              <CardText>
                Elegant serif headings, a clean modern sans for interface copy,
                and a handwritten hand for personal notes.
              </CardText>
              <OrnamentalDivider className="my-6" />
              <p className="type-letter">for you, always</p>
            </Card>

            <Card variant="blush" padding="lg">
              <CardEyebrow>Buttons</CardEyebrow>
              <CardTitle>Soft invitations</CardTitle>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button icon={<Heart size={16} />}>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="quiet">Quiet</Button>
                <Button isLoading>Loading</Button>
              </div>
            </Card>

            <Card variant="glass" padding="lg">
              <CardEyebrow>Loading states</CardEyebrow>
              <CardTitle>Waiting, gracefully</CardTitle>
              <div className="mt-6 flex flex-wrap items-center gap-8">
                <PetalLoader label="Gathering petals" />
                <div className="space-y-3">
                  <LoadingDots label="Thinking" />
                  <div className="w-56 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              </div>
            </Card>

            <Card variant="cream" padding="lg" interactive>
              <CardEyebrow>Cards &amp; surfaces</CardEyebrow>
              <CardTitle>Thoughtful containers</CardTitle>
              <CardText>
                Rounded corners, frosted glass, delicate rings and shadows that
                never shout. Hover this card to feel the lift.
              </CardText>
            </Card>
          </div>
        </section>
      </Container>

      <Container>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-4 sm:grid-cols-3"
        >
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <Card key={feature.title} animated padding="md">
                <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blush-soft text-dusty-rose-ink ring-1 ring-blush">
                  <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <CardTitle>{feature.title}</CardTitle>
                <CardText>{feature.text}</CardText>
              </Card>
            )
          })}
        </motion.div>
      </Container>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="A note for later"
        description="Modal surfaces use the same cream glass, gentle shadow and plum typography as the rest of the system."
        footer={
          <>
            <Button onClick={() => setIsModalOpen(false)}>Lovely</Button>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Close
            </Button>
          </>
        }
      >
        <p className="type-body text-plum-soft">
          Focus is trapped inside, Escape closes the note, and your place is
          restored when it disappears.
        </p>
        <OrnamentalDivider className="my-5" />
        <p className="type-letter">with all my heart</p>
      </Modal>
    </div>
  )
}
