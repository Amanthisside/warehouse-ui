import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import type { ShuttleStatus } from '../../types'

const W = 44
const H = 25

function iso(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * W, (x + y) * H - z]
}

function points(list: Array<[number, number]>) {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
}

function box(x: number, y: number, z: number, sx: number, sy: number, sz: number) {
  const top = [iso(x, y, z + sz), iso(x + sx, y, z + sz), iso(x + sx, y + sy, z + sz), iso(x, y + sy, z + sz)]
  const left = [iso(x, y + sy, z + sz), iso(x + sx, y + sy, z + sz), iso(x + sx, y + sy, z), iso(x, y + sy, z)]
  const right = [iso(x + sx, y, z + sz), iso(x + sx, y + sy, z + sz), iso(x + sx, y + sy, z), iso(x + sx, y, z)]
  return { top: points(top), left: points(left), right: points(right) }
}

const body = box(0, 0, 6, 1.6, 1.1, 22)
const pallet = box(0.15, 0.1, 28, 1.3, 0.9, 6)
const load = box(0.25, 0.2, 34, 1.1, 0.7, 30)
const light = [iso(0.5, 1.1, 18), iso(1.1, 1.1, 18), iso(1.1, 1.1, 14), iso(0.5, 1.1, 14)]

export function ShuttleIllustration({ status }: { status: ShuttleStatus }) {
  const vehicleRef = useRef<SVGGElement>(null)
  const lightRef = useRef<SVGPolygonElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tweens: gsap.core.Tween[] = []
    if (status === 'moving' && vehicleRef.current) {
      const [dx, dy] = iso(1.4, 0)
      tweens.push(
        gsap.to(vehicleRef.current, { x: dx, y: dy, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      )
    }
    if (status === 'charging' && lightRef.current) {
      tweens.push(gsap.to(lightRef.current, { opacity: 0.25, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 }))
    }
    return () => {
      tweens.forEach((tween) => tween.revert())
    }
  }, [status])

  const rails = [
    [iso(-1.4, 0.15), iso(3.2, 0.15)],
    [iso(-1.4, 0.95), iso(3.2, 0.95)],
  ]

  return (
    <svg className="mx-auto mt-3 mb-2 h-auto w-[min(100%,460px)] overflow-visible" viewBox="-130 -40 300 200" aria-hidden="true" focusable="false">
      {rails.map(([from, to], index) => (
        <line key={index} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} className="stroke-panel-3 stroke-[3] [stroke-linecap:round]" />
      ))}
      <g ref={vehicleRef}>
        <polygon points={body.left} fill="#0b5568" />
        <polygon points={body.right} fill="#08414f" />
        <polygon points={body.top} fill="#4f9db1" />
        <polygon ref={lightRef} points={points(light)} fill="#c97a0a" />
        <polygon points={pallet.left} fill="#a98050" />
        <polygon points={pallet.right} fill="#8a6640" />
        <polygon points={pallet.top} fill="#c79c62" />
        <polygon points={load.left} fill="#c79c62" />
        <polygon points={load.right} fill="#a98050" />
        <polygon points={load.top} fill="#e3c08f" />
      </g>
    </svg>
  )
}
