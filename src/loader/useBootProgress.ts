import { useEffect, useState } from 'react'
import { animate, useMotionValue } from 'framer-motion'

export type BootPhase = 'assets' | 'session' | 'slow' | 'finishing'

const SLOW_AFTER_MS = 8000
const HOLD_AT_FULL_MS = 180
const FULL_RUN_SECONDS = 1.6

export function useBootProgress(tasks: Promise<unknown>[], sessionReady: boolean) {
  const progress = useMotionValue(0)
  const [settled, setSettled] = useState(0)
  const [ready, setReady] = useState(false)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    let active = true
    tasks.forEach((task) =>
      task.finally(() => {
        if (active) setSettled((count) => count + 1)
      }),
    )
    return () => {
      active = false
    }
  }, [tasks])

  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [])

  const total = tasks.length + 1
  const completed = settled + (sessionReady ? 1 : 0)
  const target = (completed / total) * 100

  useEffect(() => {
    const from = progress.get()
    const controls = animate(progress, target, {
      duration: Math.max(0.35, ((target - from) / 100) * FULL_RUN_SECONDS),
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        if (target >= 100) window.setTimeout(() => setReady(true), HOLD_AT_FULL_MS)
      },
    })
    return () => controls.stop()
  }, [target, progress])

  let phase: BootPhase = 'session'
  if (completed >= total) phase = 'finishing'
  else if (slow && !sessionReady) phase = 'slow'
  else if (settled < tasks.length) phase = 'assets'

  return { progress, ready, phase }
}
