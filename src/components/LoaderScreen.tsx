import { useEffect, useRef } from 'react'
import { usePresence, type MotionValue } from 'framer-motion'
import gsap from 'gsap'
import type { BootPhase } from '../loader/useBootProgress'
import { InfinityScene } from './InfinityScene'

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

function DigitColumn({ hook, digits }: { hook: string; digits: string[] }) {
  return (
    <span className={`${hook} inline-block h-[1em] w-[0.6em] overflow-hidden`}>
      <span className="js-digit-strip block will-change-transform [&>span]:block [&>span]:h-[1em] [&>span]:text-center">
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
      const onesStrip = '.js-digit-ones .js-digit-strip'
      const tensStrip = '.js-digit-tens .js-digit-strip'
      const hundredsStrip = '.js-digit-hundreds .js-digit-strip'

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
        gsap.set('.js-loader-bar', { scaleX: bounded / 100 })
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
        .to('.js-loader-content', { opacity: 0, y: -14, duration: 0.28, ease: 'power2.in' })
        .to('.js-loader-top', { yPercent: -100, duration: 0.85, ease: 'power4.inOut' }, '>-0.08')
        .to('.js-loader-bottom', { yPercent: 100, duration: 0.85, ease: 'power4.inOut' }, '<')
    }

    return () => {
      exit.kill()
    }
  }, [isPresent, safeToRemove])

  return (
    <div
      className="fixed inset-0 z-[1000] overflow-hidden text-white"
      ref={rootRef}
      role="status"
      aria-label="Loading application"
    >
      <div className="js-loader-top absolute inset-x-0 top-0 h-[50.2%] bg-panel" />
      <div className="js-loader-bottom absolute inset-x-0 bottom-0 h-[50.2%] bg-panel" />

      <div className="js-loader-content relative grid h-full grid-rows-[minmax(0,1fr)_auto] p-[clamp(20px,3.5vw,40px)]">
        <div className="w-[max(220px,min(clamp(300px,54vw,780px),calc((100vh_-_80px_-_30vh)_/_0.5)))] -translate-y-[4%] self-center justify-self-center">
          <InfinityScene progress={progress} />
        </div>

        <div className="flex items-end justify-between gap-6 max-[560px]:flex-col-reverse max-[560px]:items-end max-[560px]:gap-1">
          <p className="mb-[clamp(8px,1.4vw,18px)] max-w-[340px] text-[13px] leading-normal tracking-[0.04em] text-panel-soft uppercase max-[560px]:mb-0 max-[560px]:self-start">
            {PHASE_LABELS[phase]}
          </p>
          <p
            className="flex items-start text-[clamp(72px,min(17vw,30vh),220px)] leading-none font-extralight tracking-[-0.04em] tabular-nums"
            aria-hidden="true"
          >
            <DigitColumn hook="js-digit-hundreds" digits={HUNDREDS_DIGITS} />
            <DigitColumn hook="js-digit-tens" digits={ONES_DIGITS} />
            <DigitColumn hook="js-digit-ones" digits={ONES_DIGITS} />
            <span className="mt-[0.1em] ml-[0.04em] text-[0.26em] font-light tracking-normal text-panel-soft">%</span>
          </p>
        </div>
      </div>

      <div
        className="js-loader-bar absolute inset-x-0 bottom-0 h-0.5 origin-left bg-free"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />
    </div>
  )
}
