import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { AnimatedNumber } from './AnimatedNumber'
import './RingGauge.css'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export type GaugeTone = 'signal' | 'free' | 'occupied' | 'accent'

interface Props {
  value: number
  caption: string
  label: string
  tone: GaugeTone
  decimals?: number
  size?: 'regular' | 'large'
}

export function RingGauge({ value, caption, label, tone, decimals = 0, size = 'regular' }: Props) {
  const arcRef = useRef<SVGCircleElement>(null)
  const shownRef = useRef(0)

  useEffect(() => {
    const arc = arcRef.current
    if (!arc) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const proxy = { value: shownRef.current }
    const render = () => {
      arc.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, proxy.value)) / 100))
    }
    render()
    const tween = gsap.to(proxy, { value, duration: reduced ? 0 : 1.1, ease: 'power3.out', onUpdate: render })
    return () => {
      shownRef.current = proxy.value
      tween.kill()
    }
  }, [value])

  return (
    <div className={`ring-gauge is-${tone} is-${size}`} role="img" aria-label={label}>
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <circle cx="64" cy="64" r={RADIUS} className="ring-track" />
        <circle
          ref={arcRef}
          cx="64"
          cy="64"
          r={RADIUS}
          className="ring-arc"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <div className="ring-label" aria-hidden="true">
        <AnimatedNumber value={value} decimals={decimals} className="ring-value" />
        <span>{caption}</span>
      </div>
    </div>
  )
}
