import { useEffect, useRef } from 'react'
import { usePresence, type MotionValue } from 'framer-motion'
import gsap from 'gsap'
import type { BootPhase } from '../loader/useBootProgress'
import { InfinityScene } from './InfinityScene'
import './LoaderScreen.css'

interface Props {
  progress: MotionValue<number>
  phase: BootPhase
}

const PHASE_LABELS: Record<BootPhase, string> = {
  assets: 'Preparing the warehouse floor',
  session: 'Checking your session',
  slow: 'Waking the server. First load can take up to a minute.',
  finishing: 'Almost ready',
}

const ONES_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
const HUNDREDS_DIGITS = ['', '1']

function clamp(value: number) {
  return Math.min(1, Math.max(0, value))
}

function DigitColumn({ className, digits }: { className: string; digits: string[] }) {
  return (
    <span className={`digit ${className}`}>
      <span className="digit-strip">
        {digits.map((digit, index) => (
          <span key={index}>{digit}</span>
        ))}
      </span>
    </span>
  )
}

export function LoaderScreen({ progress, phase }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [isPresent, safeToRemove] = usePresence()

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const context = gsap.context(() => {
      const onesStrip = '.digit-ones .digit-strip'
      const tensStrip = '.digit-tens .digit-strip'
      const hundredsStrip = '.digit-hundreds .digit-strip'

      const render = (value: number) => {
        const bounded = Math.min(100, Math.max(0, value))
        const ones = bounded % 10
        gsap.set(onesStrip, { yPercent: -ones * (100 / ONES_DIGITS.length) })
        gsap.set(tensStrip, {
          yPercent: -(Math.floor(bounded / 10) + clamp(ones - 9)) * (100 / ONES_DIGITS.length),
        })
        gsap.set(hundredsStrip, {
          yPercent: -clamp(bounded - 99) * (100 / HUNDREDS_DIGITS.length),
        })
        gsap.set('.loader-bar', { scaleX: bounded / 100 })
      }

      render(progress.get())
      const unsubscribe = progress.on('change', render)
      return () => unsubscribe()
    }, root)

    return () => context.revert()
  }, [progress])

  useEffect(() => {
    if (isPresent) return
    const root = rootRef.current
    if (!root) {
      safeToRemove?.()
      return
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const exit = gsap.timeline({ onComplete: () => safeToRemove?.() })

    if (reduced) {
      exit.to(root, { opacity: 0, duration: 0.2 })
    } else {
      exit
        .to('.loader-content', { opacity: 0, y: -14, duration: 0.28, ease: 'power2.in' })
        .to('.loader-half-top', { yPercent: -100, duration: 0.85, ease: 'power4.inOut' }, '>-0.08')
        .to('.loader-half-bottom', { yPercent: 100, duration: 0.85, ease: 'power4.inOut' }, '<')
    }

    return () => {
      exit.kill()
    }
  }, [isPresent, safeToRemove])

  return (
    <div className="loader" ref={rootRef} role="status" aria-label="Loading application">
      <div className="loader-half loader-half-top" />
      <div className="loader-half loader-half-bottom" />

      <div className="loader-content">
        <div className="loader-art">
          <InfinityScene progress={progress} />
        </div>

        <div className="loader-footer">
          <p className="loader-status">{PHASE_LABELS[phase]}</p>
          <p className="loader-percent" aria-hidden="true">
            <DigitColumn className="digit-hundreds" digits={HUNDREDS_DIGITS} />
            <DigitColumn className="digit-tens" digits={ONES_DIGITS} />
            <DigitColumn className="digit-ones" digits={ONES_DIGITS} />
            <span className="loader-percent-sign">%</span>
          </p>
        </div>
      </div>

      <div className="loader-bar" aria-hidden="true" />
    </div>
  )
}
