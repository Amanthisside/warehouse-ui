import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRightOutlined } from '@ant-design/icons'
import { BrandMark } from './BrandMark'
import './LoginShowcase.css'

interface Slide {
  image: string
  lead: string
  text: string
}

const SLIDES: Slide[] = [
  {
    image: '/media/login-1.jpg',
    lead: 'Floor map',
    text: 'See all 24 storage locations and the A1 transfer point at a glance, refreshed every few seconds.',
  },
  {
    image: '/media/login-2.jpg',
    lead: 'Pallet details',
    text: 'Pallet number, barcode, product and quantity, one click away from any occupied location.',
  },
  {
    image: '/media/login-4.jpg',
    lead: 'Transfer point',
    text: 'Pallets enter and leave through A1. Unloading returns the pallet there and frees the location.',
  },
  {
    image: '/media/login-3.jpg',
    lead: 'Shuttle status',
    text: 'Check the shuttle identifier, its status and battery level whenever you need to.',
  },
]

const TILE_CLASSES = ['tile-tall', 'tile-top', 'tile-wide', 'tile-bottom']
const SLIDE_INTERVAL_MS = 2600

function ImageTile({ src, active, className }: { src: string; active: boolean; className: string }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={`showcase-tile ${className} ${active ? 'is-active' : ''}`}>
      <img
        className={loaded ? 'is-loaded' : ''}
        src={src}
        alt=""
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(false)}
      />
      <span className="corner corner-tl" />
      <span className="corner corner-tr" />
      <span className="corner corner-bl" />
      <span className="corner corner-br" />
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
      className="showcase"
      role="group"
      aria-roledescription="carousel"
      aria-label="What you can do"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="showcase-brand">
        <BrandMark size={24} tone="light" />
        Warehouse Management
      </div>

      <div className="showcase-grid" aria-hidden="true">
        <div className="showcase-fade showcase-fade-top" />
        <div className="showcase-fade showcase-fade-bottom" />
        {SLIDES.map((item, index) => (
          <ImageTile
            key={item.image}
            src={item.image}
            active={activeIndex === index}
            className={TILE_CLASSES[index]}
          />
        ))}
      </div>

      <div className="showcase-caption">
        <div className="showcase-caption-text" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={activeIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <strong>{slide.lead}</strong> {slide.text}
            </motion.p>
          </AnimatePresence>
        </div>
        <button type="button" className="showcase-next" aria-label="Next slide" onClick={goToNext}>
          <ArrowRightOutlined />
        </button>
      </div>

      <p className="showcase-tagline">Every pallet, every location, always current.</p>

      <div className="showcase-dots">
        {SLIDES.map((item, index) => (
          <button
            key={item.lead}
            type="button"
            className={activeIndex === index ? 'is-active' : ''}
            onClick={() => setActiveIndex(index)}
            aria-label={`Show slide ${index + 1}: ${item.lead}`}
            aria-current={activeIndex === index}
          />
        ))}
      </div>
    </div>
  )
}
