import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowRightOutlined } from '@ant-design/icons'
import { LOGIN_IMAGES } from '../media'

interface Slide {
  image: string
  lead: string
  text: string
}

const SLIDES: Slide[] = [
  {
    image: LOGIN_IMAGES.floor,
    lead: 'Floor map',
    text: 'See all 24 storage locations and the A1 transfer point at a glance, refreshed every few seconds.',
  },
  {
    image: LOGIN_IMAGES.pallet,
    lead: 'Pallet details',
    text: 'Pallet number, barcode, product and quantity, one click away from any occupied location.',
  },
  {
    image: LOGIN_IMAGES.transfer,
    lead: 'Transfer point',
    text: 'Pallets enter and leave through A1. Unloading returns the pallet there and frees the location.',
  },
  {
    image: LOGIN_IMAGES.shuttle,
    lead: 'Shuttle status',
    text: 'Check the shuttle identifier, its status and battery level whenever you need to.',
  },
]

const TILE_PLACEMENT = [
  'col-start-1 row-start-1 row-span-2',
  'col-start-2 row-start-1',
  'col-start-1 col-span-2 row-start-3',
  'col-start-2 row-start-2',
]
const SLIDE_INTERVAL_MS = 2600

const CORNERS = [
  { position: '-top-2 -left-2 border-t border-l', away: '-translate-x-2 -translate-y-2' },
  { position: '-top-2 -right-2 border-t border-r', away: 'translate-x-2 -translate-y-2' },
  { position: '-bottom-2 -left-2 border-b border-l', away: '-translate-x-2 translate-y-2' },
  { position: '-bottom-2 -right-2 border-b border-r', away: 'translate-x-2 translate-y-2' },
]

function ImageTile({ src, active, placement }: { src: string; active: boolean; placement: string }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={clsx('relative min-h-0 rounded-md bg-[#123846]', active ? 'z-10' : 'z-0', placement)}>
      <img
        className={clsx(
          'block size-full rounded-md object-cover transition-opacity duration-700 motion-reduce:transition-none',
          !loaded ? 'opacity-0' : active ? 'opacity-100' : 'opacity-40',
        )}
        src={src}
        alt=""
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(false)}
      />
      {CORNERS.map((corner) => (
        <span
          key={corner.position}
          className={clsx(
            'pointer-events-none absolute size-4 border-white/60 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none',
            corner.position,
            active ? 'translate-x-0 translate-y-0 opacity-100' : clsx('opacity-0', corner.away),
          )}
        />
      ))}
    </div>
  )
}

export function LoginShowcase() {
  const reducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reducedMotion || paused) return
    const timer = window.setTimeout(
      () => setActiveIndex((current) => (current + 1) % SLIDES.length),
      SLIDE_INTERVAL_MS,
    )
    return () => window.clearTimeout(timer)
  }, [activeIndex, paused, reducedMotion])

  const slide = SLIDES[activeIndex]
  const goToNext = () => setActiveIndex((current) => (current + 1) % SLIDES.length)

  return (
    <div
      className="flex size-full min-h-0 max-w-[500px] flex-col items-center justify-center gap-[clamp(12px,2.4vh,28px)] text-white"
      role="group"
      aria-roledescription="carousel"
      aria-label="What you can do"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="relative grid max-h-[420px] min-h-[120px] w-full flex-[1_1_auto] grid-cols-[1.55fr_1fr] grid-rows-[repeat(3,minmax(0,1fr))] gap-2 rounded-md"
        aria-hidden="true"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-linear-to-b from-panel to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-linear-to-t from-panel to-transparent" />
        {SLIDES.map((item, index) => (
          <ImageTile
            key={item.image}
            src={item.image}
            active={activeIndex === index}
            placement={TILE_PLACEMENT[index]}
          />
        ))}
      </div>

      <div className="flex w-full items-end gap-4 rounded-[10px] border border-dashed border-white/15 px-5 py-[clamp(10px,1.8vh,16px)]">
        <div className="flex min-h-12 flex-1 items-end" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={activeIndex}
              className="text-xs leading-4 text-white/55 [@media(max-height:600px)]:text-[11px] [@media(max-height:600px)]:leading-[14px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <strong className="font-semibold text-white">{slide.lead}</strong> {slide.text}
            </motion.p>
          </AnimatePresence>
        </div>
        <button
          type="button"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white/20 text-sm text-white transition-colors hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white motion-reduce:transition-none"
          aria-label="Next slide"
          onClick={goToNext}
        >
          <ArrowRightOutlined />
        </button>
      </div>

      <p className="max-w-[320px] text-center font-display text-[28px] leading-[1.1] font-semibold [@media(max-height:720px)]:hidden">
        Every pallet, every location, always current.
      </p>

      <div className="flex gap-2">
        {SLIDES.map((item, index) => (
          <button
            key={item.lead}
            type="button"
            className={clsx(
              'h-1 cursor-pointer rounded-full p-0 transition-[width,background] duration-[250ms] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white motion-reduce:transition-none',
              activeIndex === index ? 'w-10 bg-white' : 'w-4 bg-white/35',
            )}
            onClick={() => setActiveIndex(index)}
            aria-label={`Show slide ${index + 1}: ${item.lead}`}
            aria-current={activeIndex === index}
          />
        ))}
      </div>
    </div>
  )
}
