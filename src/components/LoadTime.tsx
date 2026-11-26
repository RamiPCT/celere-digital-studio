import { useEffect, useState } from 'react'

const format = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Momento (ms) en que el contenido principal apareció en pantalla en este dispositivo. */
function measure(): Promise<number | null> {
  const fallback = (): number | null => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]
    if (fcp) return fcp.startTime
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (nav && nav.domContentLoadedEventEnd > 0) return nav.domContentLoadedEventEnd
    return null
  }

  return new Promise((resolve) => {
    const lcpSupported =
      typeof PerformanceObserver !== 'undefined' &&
      (PerformanceObserver.supportedEntryTypes || []).includes('largest-contentful-paint')
    if (!lcpSupported) {
      resolve(fallback())
      return
    }
    let latest = 0
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) latest = Math.max(latest, entry.startTime)
    })
    observer.observe({ type: 'largest-contentful-paint', buffered: true })
    window.setTimeout(() => {
      observer.disconnect()
      resolve(latest || fallback())
    }, 300)
  })
}

/** Muestra el tiempo real de carga de esta página en el dispositivo de quien la visita. */
export function LoadTime() {
  const [seconds, setSeconds] = useState<number | null>(null)

  useEffect(() => {
    let frame = 0
    let cancelled = false
    measure().then((ms) => {
      if (cancelled || ms == null) return
      const target = ms / 1000
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setSeconds(target)
        return
      }
      const start = performance.now()
      const duration = 650
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration)
        setSeconds(target * (1 - Math.pow(1 - progress, 3)))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [])

  return <strong className="load-time">{seconds == null ? '…' : `${format.format(seconds)} s`}</strong>
}
