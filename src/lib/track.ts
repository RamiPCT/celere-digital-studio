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

// De dónde viene la visita, para saber qué canal trae cada contacto: los parámetros UTM del enlace
// (por ejemplo, el de la biografía de Instagram) o, si no hay, el dominio desde el que se llegó.
// Se lee de la URL en el momento; no se guarda nada en el navegador.
export function visitSource(): string {
  if (typeof window === 'undefined') return ''
  try {
    const params = new URLSearchParams(window.location.search)
    const utm = ['utm_source', 'utm_medium', 'utm_campaign']
      .map((key) => (params.get(key) || '').trim())
      .filter(Boolean)
    if (utm.length) return utm.join(' / ').slice(0, 120)
    const own = window.location.hostname.replace(/^www\./, '')
    const from = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''
    if (from && from !== own) return from
  } catch {
    // Sin origen, el contacto llega igual.
  }
  return 'directo'
}
