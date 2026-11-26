// Registro de conversiones sin cookies. Si está activa Vercel Web Analytics (window.va)
// o una capa de datos (window.dataLayer), el evento se envía; si no, no hace nada.
type EventData = Record<string, string | number | boolean>

declare global {
  interface Window {
    va?: (action: 'event', payload: { name: string; data?: EventData }) => void
    dataLayer?: unknown[]
  }
}

export function track(name: string, data?: EventData): void {
  if (typeof window === 'undefined') return
  try {
    window.va?.('event', { name, data })
    window.dataLayer?.push({ event: name, ...data })
  } catch {
    // La analítica nunca debe romper la web.
  }
}
