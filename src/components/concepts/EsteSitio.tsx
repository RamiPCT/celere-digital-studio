import { useEffect, useState } from 'react'
import { LoadTime } from '../LoadTime'

type Stats = { kb: number; requests: number; thirdParty: number; cookies: number }

/** Datos medidos en el navegador de quien visita la web, no números escritos a mano. */
export function EsteSitio() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    const bytes = (nav?.encodedBodySize || 0) + resources.reduce((n, r) => n + (r.encodedBodySize || 0), 0)
    const thirdParty = resources.filter((r) => {
      try {
        return new URL(r.name).origin !== window.location.origin
      } catch {
        return false
      }
    }).length
    setStats({
      kb: Math.max(1, Math.round(bytes / 1024)),
      requests: resources.length + 1,
      thirdParty,
      cookies: document.cookie ? document.cookie.split(';').length : 0,
    })
  }, [])

  const value = (v: number | undefined, unit = '') => (v == null ? '…' : `${v.toLocaleString('es-ES')}${unit}`)

  return (
    <div className="cx cx-sitio">
      <p className="cx-sitio__lead">Medido ahora mismo en tu navegador:</p>
      <dl className="cx-sitio__stats">
        <div>
          <dt>Tiempo hasta ver la página</dt>
          <dd>
            <LoadTime />
          </dd>
        </div>
        <div>
          <dt>Peso descargado</dt>
          <dd>{value(stats?.kb, ' KB')}</dd>
        </div>
        <div>
          <dt>Archivos descargados</dt>
          <dd>{value(stats?.requests)}</dd>
        </div>
        <div>
          <dt>Peticiones a otras empresas</dt>
          <dd>{value(stats?.thirdParty)}</dd>
        </div>
        <div>
          <dt>Cookies</dt>
          <dd>{value(stats?.cookies)}</dd>
        </div>
      </dl>
      <p className="cx-sitio__foot">
        El HTML llega completo desde el servidor, las tipografías se sirven desde aquí y no usamos herramientas de
        seguimiento con cookies, así que no hace falta pedirte permiso con un banner.
      </p>
    </div>
  )
}
