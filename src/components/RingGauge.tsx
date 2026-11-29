import { useEffect, useRef } from 'react'
import clsx from 'clsx'
import gsap from 'gsap'
import { AnimatedNumber } from './AnimatedNumber'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export type GaugeTone = 'signal' | 'free' | 'occupied' | 'accent'

const TONE_STROKE: Record<GaugeTone, string> = {
  signal: 'stroke-signal',
  free: 'stroke-free-data',
  occupied: 'stroke-occupied-data',
  accent: 'stroke-[#4f9db1]',
}

interface Props {
  value: number
  caption: string
  label: string
  tone: GaugeTone
  decimals?: number
  size?: 'regular' | 'large'
  surface?: 'panel' | 'light'
}

export function RingGauge({ value, caption, label, tone, decimals = 0, size = 'regular', surface = 'panel' }: Props) {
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
    <div
      className={clsx(
        'relative aspect-square',
        size === 'large' ? 'w-[clamp(170px,20vw,220px)]' : 'w-[clamp(120px,12vw,150px)]',
      )}
      role="img"
      aria-label={label}
    >
      <svg className="size-full -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
        <circle
          cx="64"
          cy="64"
          r={RADIUS}
          className={clsx('fill-none stroke-[10]', surface === 'panel' ? 'stroke-panel-3' : 'stroke-line')}
        />
        <circle
          ref={arcRef}
          cx="64"
          cy="64"
          r={RADIUS}
          className={clsx('fill-none stroke-[10] [stroke-linecap:round]', TONE_STROKE[tone])}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center leading-[1.1]" aria-hidden="true">
        <AnimatedNumber value={value} decimals={decimals} className={size === 'large' ? 'text-[40px] font-extralight' : 'text-[26px] font-light'} />
        <span className={clsx('text-[11px] tracking-[0.04em]', surface === 'panel' ? 'text-panel-soft' : 'text-muted')}>
          {caption}
        </span>
      </div>
    </div>
  )
}
