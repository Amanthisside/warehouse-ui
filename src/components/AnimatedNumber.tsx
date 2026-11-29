import { useEffect, useRef } from 'react'
import clsx from 'clsx'
import gsap from 'gsap'

interface Props {
  value: number
  decimals?: number
  className?: string
}

function format(value: number, decimals: number) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function AnimatedNumber({ value, decimals = 0, className }: Props) {
  const elementRef = useRef<HTMLSpanElement>(null)
  const shownRef = useRef(0)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return
    const proxy = { current: shownRef.current }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.textContent = format(proxy.current, decimals)

    const tween = gsap.to(proxy, {
      current: value,
      duration: reduced ? 0 : 0.9,
      ease: 'power3.out',
      onUpdate: () => {
        element.textContent = format(proxy.current, decimals)
      },
    })

    return () => {
      shownRef.current = proxy.current
      tween.kill()
    }
  }, [value, decimals])

  return <span ref={elementRef} className={clsx('tabular-nums', className)} aria-label={format(value, decimals)} />
}
