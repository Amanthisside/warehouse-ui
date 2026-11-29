import { useCallback, useEffect, useRef, useState } from 'react'

export function usePolling<T>(fetcher: (signal: AbortSignal) => Promise<T>, intervalMs: number) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    try {
      const result = await fetcher(controller.signal)
      if (controller.signal.aborted) return
      setData(result)
      setError(null)
      setUpdatedAt(Date.now())
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === 'AbortError') return
      setError(caught instanceof Error ? caught : new Error('Something went wrong.'))
    }
  }, [fetcher])

  useEffect(() => {
    const firstRun = window.setTimeout(refresh, 0)
    const timer = window.setInterval(() => {
      if (!document.hidden) refresh()
    }, intervalMs)
    const onVisibilityChange = () => {
      if (!document.hidden) refresh()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearTimeout(firstRun)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      controllerRef.current?.abort()
    }
  }, [refresh, intervalMs])

  return { data, error, updatedAt, refresh }
}
