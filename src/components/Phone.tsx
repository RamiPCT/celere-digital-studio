import { useEffect, useRef, useState, type ReactNode } from 'react'

// Marco de móvil para enseñar los conceptos: cromado como el logo, barra de estado, isla, barra de inicio
// y un reflejo en el cristal. En escritorio se inclina un poco siguiendo al ratón.

function clock() {
  const d = new Date()
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function Phone({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [time, setTime] = useState('9:41')

  useEffect(() => {
    setTime(clock())
    const id = window.setInterval(() => setTime(clock()), 20000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const phone = ref.current
    const area = phone?.closest<HTMLElement>('.work__panel')
    if (!phone || !area) return
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const cur = { x: 0, y: 0 }
    const tgt = { x: 0, y: 0 }
    const tick = () => {
      cur.x += (tgt.x - cur.x) * 0.1
      cur.y += (tgt.y - cur.y) * 0.1
      phone.style.setProperty('--rx', `${(-cur.y * 7).toFixed(2)}deg`)
      phone.style.setProperty('--ry', `${(cur.x * 9).toFixed(2)}deg`)
      phone.style.setProperty('--gx', `${(50 + cur.x * 40).toFixed(1)}%`)
      raf = Math.abs(tgt.x - cur.x) + Math.abs(tgt.y - cur.y) > 0.001 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      const r = phone.getBoundingClientRect()
      tgt.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.5)))
      tgt.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.2)))
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onLeave = () => {
      tgt.x = 0
      tgt.y = 0
      if (!raf) raf = requestAnimationFrame(tick)
    }
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className="phone-stage">
      <div className="device device--phone" ref={ref}>
        <span className="phone__btn phone__btn--action" aria-hidden="true" />
        <span className="phone__btn phone__btn--up" aria-hidden="true" />
        <span className="phone__btn phone__btn--down" aria-hidden="true" />
        <span className="phone__btn phone__btn--power" aria-hidden="true" />
        <div className="phone__glass">
          {children}
          <div className="phone__status" aria-hidden="true">
            <span className="phone__time">{time}</span>
            <span className="phone__island" />
            <span className="phone__icons">
              <svg viewBox="0 0 18 12" width="18" height="12">
                <rect x="0" y="8" width="3" height="4" rx="1" />
                <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                <rect x="10" y="3" width="3" height="9" rx="1" />
                <rect x="15" y="0" width="3" height="12" rx="1" />
              </svg>
              <svg viewBox="0 0 16 12" width="16" height="12">
                <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.7 10.7 0 0 0 8 .4 10.7 10.7 0 0 0 .5 3.4l1.2 1.3A9 9 0 0 1 8 2.2Zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3A7.2 7.2 0 0 0 8 4a7.2 7.2 0 0 0-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4Zm0 3.5c.5 0 1 .2 1.3.5L8 11.6 6.7 9.8c.3-.3.8-.5 1.3-.5Z" />
              </svg>
              <svg viewBox="0 0 27 12" width="25" height="12">
                <rect x="0.5" y="0.5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity="0.45" />
                <rect x="2" y="2" width="17" height="8" rx="2" />
                <path d="M24.5 4v4c.8-.3 1.5-1 1.5-2s-.7-1.7-1.5-2Z" opacity="0.45" />
              </svg>
            </span>
          </div>
          <span className="phone__home" aria-hidden="true" />
          <span className="phone__glare" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
