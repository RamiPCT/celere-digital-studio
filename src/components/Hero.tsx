import { useEffect, useRef } from 'react'
import { hero } from '../content/home'
import { LoadTime } from './LoadTime'
import { track } from '../lib/track'

// Geometría del anillo en un lienzo de 1000 × 1000: la misma apertura que la C del logo.
const C = 500
const R = 440
const START_DEG = 30
const point = (deg: number) => {
  const a = (deg * Math.PI) / 180
  return { x: C + R * Math.cos(a), y: C - R * Math.sin(a) }
}
const top = point(46)
const bottom = point(320)
const RING = `M${top.x.toFixed(1)} ${top.y.toFixed(1)}A${R} ${R} 0 1 0 ${bottom.x.toFixed(1)} ${bottom.y.toFixed(1)}`
const start = point(START_DEG)

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const dotRef = useRef<SVGCircleElement>(null)

  // El destello sigue al puntero alrededor de la órbita (solo con ratón y sin movimiento reducido).
  useEffect(() => {
    const section = heroRef.current
    const dot = dotRef.current
    const svg = dot?.ownerSVGElement
    if (!section || !dot || !svg) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let current = START_DEG
    let target = START_DEG
    let frame = 0
    const place = (deg: number) => {
      const p = point(deg)
      dot.setAttribute('cx', p.x.toFixed(1))
      dot.setAttribute('cy', p.y.toFixed(1))
    }
    const step = () => {
      const diff = ((target - current + 540) % 360) - 180
      current += diff * 0.1
      place(current)
      frame = Math.abs(diff) > 0.2 ? requestAnimationFrame(step) : 0
    }
    const onMove = (e: PointerEvent) => {
      const box = svg.getBoundingClientRect()
      const cx = box.left + box.width / 2
      const cy = box.top + box.height / 2
      target = (Math.atan2(cy - e.clientY, e.clientX - cx) * 180) / Math.PI
      if (!frame) frame = requestAnimationFrame(step)
    }
    section.addEventListener('pointermove', onMove)
    return () => {
      section.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
      <div className="wrap hero__grid">
        <h1 id="hero-title" className="hero__title">
          <span className="hero__kicker">
            {hero.kicker}
            <span className="sr-only">. </span>
          </span>
          {hero.title}
        </h1>
        <div className="hero__aside">
          <p className="hero__lead">{hero.lead}</p>
          <p className="hero__speed">
            Esta página ha tardado <LoadTime /> en mostrarse en tu dispositivo.
          </p>
          <div className="hero__actions">
            <a className="btn btn--light" href="#contacto" onClick={() => track('cta_click', { place: 'hero' })}>
              Pedir presupuesto
            </a>
            <a className="text-link" href="#trabajo">
              Ver trabajos
            </a>
          </div>
        </div>
      </div>
      <div className="hero__orbit">
        <svg viewBox="0 0 1000 1000" focusable="false" aria-hidden="true">
          <path className="hero__ring" d={RING} pathLength={1} />
          <circle ref={dotRef} className="hero__diamond" cx={start.x.toFixed(1)} cy={start.y.toFixed(1)} r={7} />
        </svg>
        <p className="hero__entry">
          <span className="hero__word" lang="es">
            cé·le·re
          </span>
          <em>adj.</em>
          <span>Rápido, pronto.</span>
        </p>
      </div>
    </section>
  )
}
