import { useEffect, useRef } from 'react'
import type { MotionValue } from 'framer-motion'

const POINTS = 130
const STRANDS = 52
const PARTICLES = 90
const TUBE_RADIUS = 0.078
const DEPTH = 0.3
const CAMERA_DISTANCE = 3.4
const PITCH = 0.28
const MAX_STAGGER = POINTS * 0.1
const FIGURE_WIDTH_RATIO = 0.43

type Tone = [number, number, number]

const HARBOR_TONES: Array<{ tone: Tone; weight: number }> = [
  { tone: [64, 168, 196], weight: 18 },
  { tone: [30, 110, 140], weight: 10 },
  { tone: [60, 200, 150], weight: 14 },
  { tone: [232, 84, 48], weight: 26 },
  { tone: [240, 150, 24], weight: 18 },
  { tone: [214, 172, 112], weight: 14 },
]
const TOTAL_WEIGHT = HARBOR_TONES.reduce((sum, entry) => sum + entry.weight, 0)

function pickTone(roll: number): Tone {
  let remaining = roll * TOTAL_WEIGHT
  for (const entry of HARBOR_TONES) {
    remaining -= entry.weight
    if (remaining <= 0) return entry.tone
  }
  return HARBOR_TONES[0].tone
}

interface Strand {
  radius: number
  phase: number
  turns: number
  speed: number
  stagger: number
  stroke: string
}

interface Particle {
  strand: number
  position: number
  speed: number
  size: number
}

function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function curvePoint(index: number): [number, number, number] {
  const angle = (index / POINTS) * Math.PI * 2
  const sine = Math.sin(angle)
  const cosine = Math.cos(angle)
  const denominator = 1 + sine * sine
  return [cosine / denominator, (sine * cosine) / denominator, DEPTH * sine]
}

function normalize(x: number, y: number, z: number): [number, number, number] {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}

function buildCurve() {
  const count = POINTS + 1
  const position = new Float32Array(count * 3)
  const normalA = new Float32Array(count * 3)
  const normalB = new Float32Array(count * 3)
  const taper = new Float32Array(count)
  const sine = new Float32Array(count)

  for (let index = 0; index < count; index += 1) {
    const point = curvePoint(index)
    const before = curvePoint(index - 1)
    const after = curvePoint(index + 1)
    const tangent = normalize(after[0] - before[0], after[1] - before[1], after[2] - before[2])
    const first = normalize(tangent[1], -tangent[0], 0)
    const second = normalize(
      tangent[1] * first[2] - tangent[2] * first[1],
      tangent[2] * first[0] - tangent[0] * first[2],
      tangent[0] * first[1] - tangent[1] * first[0],
    )
    const angle = (index / POINTS) * Math.PI * 2

    position.set(point, index * 3)
    normalA.set(first, index * 3)
    normalB.set(second, index * 3)
    taper[index] = 0.8 + 0.2 * Math.cos(2 * angle)
    sine[index] = angle
  }

  return { position, normalA, normalB, taper, angles: sine }
}

function buildStrands(): Strand[] {
  const random = createRandom(7)
  const turnOptions = [1, 2, 3, -1, -2, -3]

  return Array.from({ length: STRANDS }, (_, index) => {
    const tone = pickTone(random())
    const alpha = 0.22 + random() * 0.26
    return {
      radius: TUBE_RADIUS * (0.25 + 0.75 * Math.pow(random(), 0.7)),
      phase: random() * Math.PI * 2,
      turns: turnOptions[Math.floor(random() * turnOptions.length)],
      speed: (random() < 0.5 ? -1 : 1) * (0.25 + random() * 0.5),
      stagger: (index / STRANDS) * MAX_STAGGER,
      stroke: `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, ${alpha.toFixed(2)})`,
    }
  })
}

function buildParticles(): Particle[] {
  const random = createRandom(23)
  return Array.from({ length: PARTICLES }, () => ({
    strand: Math.floor(random() * STRANDS),
    position: random() * POINTS,
    speed: 16 + random() * 44,
    size: 0.9 + random() * 1.3,
  }))
}

export function InfinityScene({ progress }: { progress: MotionValue<number> }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!container || !canvas || !context) return

    const curve = buildCurve()
    const strands = buildStrands()
    const particles = buildParticles()
    const screen = strands.map(() => new Float32Array((POINTS + 1) * 2))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let ratio = 1
    let frameId = 0
    let startedAt = 0
    let lastTime = 0

    const resize = () => {
      const bounds = container.getBoundingClientRect()
      ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = Math.max(1, Math.round(bounds.width * ratio))
      height = Math.max(1, Math.round(bounds.height * ratio))
      canvas.width = width
      canvas.height = height
    }

    const observer = new ResizeObserver(resize)
    observer.observe(container)
    resize()

    const render = (now: number) => {
      if (!startedAt) startedAt = now
      const elapsed = reducedMotion ? 0 : (now - startedAt) / 1000
      const delta = reducedMotion ? 0 : Math.min(0.05, (now - lastTime) / 1000 || 0)
      lastTime = now

      const head = (progress.get() / 100) * (POINTS + MAX_STAGGER)
      const yaw = reducedMotion ? 0.18 : 0.38 * Math.sin(elapsed * 0.35)
      const pitch = PITCH + (reducedMotion ? 0 : 0.05 * Math.sin(elapsed * 0.5))
      const cosYaw = Math.cos(yaw)
      const sinYaw = Math.sin(yaw)
      const cosPitch = Math.cos(pitch)
      const sinPitch = Math.sin(pitch)
      const unit = width * FIGURE_WIDTH_RATIO
      const centerX = width / 2
      const centerY = height / 2

      context.clearRect(0, 0, width, height)
      context.globalCompositeOperation = 'lighter'
      context.lineWidth = 0.9 * ratio
      context.lineJoin = 'round'

      strands.forEach((strand, strandIndex) => {
        const points = screen[strandIndex]
        const end = Math.min(POINTS, Math.floor(head - strand.stagger))
        if (end < 1) return

        for (let index = 0; index <= end; index += 1) {
          const angle = curve.angles[index]
          const phi = strand.phase + strand.turns * angle + elapsed * strand.speed
          const radius = strand.radius * curve.taper[index]
          const offsetA = Math.cos(phi) * radius
          const offsetB = Math.sin(phi) * radius
          const base = index * 3

          const x = curve.position[base] + curve.normalA[base] * offsetA + curve.normalB[base] * offsetB
          const y = curve.position[base + 1] + curve.normalA[base + 1] * offsetA + curve.normalB[base + 1] * offsetB
          const z = curve.position[base + 2] + curve.normalA[base + 2] * offsetA + curve.normalB[base + 2] * offsetB

          const turnedX = x * cosYaw + z * sinYaw
          const turnedZ = -x * sinYaw + z * cosYaw
          const tiltedY = y * cosPitch - turnedZ * sinPitch
          const tiltedZ = y * sinPitch + turnedZ * cosPitch
          const scale = CAMERA_DISTANCE / (CAMERA_DISTANCE - tiltedZ)

          points[index * 2] = centerX + turnedX * scale * unit
          points[index * 2 + 1] = centerY - tiltedY * scale * unit
        }

        context.beginPath()
        context.moveTo(points[0], points[1])
        for (let index = 1; index <= end; index += 1) {
          context.lineTo(points[index * 2], points[index * 2 + 1])
        }
        context.strokeStyle = strand.stroke
        context.stroke()
      })

      particles.forEach((particle) => {
        const strand = strands[particle.strand]
        const end = Math.min(POINTS, head - strand.stagger)
        if (end < 3) return

        particle.position += particle.speed * delta
        if (particle.position > end) {
          particle.position = end >= POINTS - 0.5 ? particle.position - POINTS : 0
        }

        const points = screen[particle.strand]
        const locate = (value: number): [number, number] => {
          const clamped = Math.max(0, Math.min(POINTS, value))
          const lower = Math.floor(clamped)
          const upper = Math.min(POINTS, lower + 1)
          const fraction = clamped - lower
          return [
            points[lower * 2] + (points[upper * 2] - points[lower * 2]) * fraction,
            points[lower * 2 + 1] + (points[upper * 2 + 1] - points[lower * 2 + 1]) * fraction,
          ]
        }

        const [headX, headY] = locate(particle.position)
        const [tailX, tailY] = locate(particle.position - 3)
        context.strokeStyle = 'rgba(232, 255, 249, 0.55)'
        context.lineWidth = particle.size * 0.8 * ratio
        context.beginPath()
        context.moveTo(tailX, tailY)
        context.lineTo(headX, headY)
        context.stroke()

        context.fillStyle = 'rgba(240, 255, 250, 0.95)'
        context.beginPath()
        context.arc(headX, headY, particle.size * 0.9 * ratio, 0, Math.PI * 2)
        context.fill()
      })

      frameId = requestAnimationFrame(render)
    }

    frameId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frameId)
      observer.disconnect()
    }
  }, [progress])

  return (
    <div
      className="aspect-[2/1] w-full [-webkit-box-reflect:below_-8%_linear-gradient(to_bottom,transparent_52%,rgba(255,255,255,0.2))]"
      ref={containerRef}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block size-full drop-shadow-[0_0_14px_rgba(79,179,200,0.35)]" />
    </div>
  )
}
