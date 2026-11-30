import { useEffect, useRef } from 'react'
import { hero } from '../content/home'
import { LoadTime } from './LoadTime'
import { track } from '../lib/track'
import { ParticleField } from './fx/ParticleField'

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
  const dotRef = useRef<SVGGElement>(null)
  const orbitRef = useRef<HTMLDivElement>(null)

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
      dot.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)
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
      <ParticleField orbitRef={orbitRef} />
      <div className="hero__orbit" ref={orbitRef}>
        <svg viewBox="0 0 1000 1000" focusable="false" aria-hidden="true">
          <defs>
            {/* Cromado del logo: franjas de luz y sombra sobre metal. */}
            <linearGradient id="hero-chrome" x1="80" y1="80" x2="920" y2="920" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.22" stopColor="#8d939a" />
              <stop offset="0.38" stopColor="#f4f6f8" />
              <stop offset="0.55" stopColor="#5f656c" />
              <stop offset="0.72" stopColor="#dfe3e7" />
              <stop offset="1" stopColor="#7b8188" />
            </linearGradient>
            <radialGradient id="hero-glow">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="0.35" stopColor="#dfe8ff" stopOpacity="0.18" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hero-streak" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="hero__ring" d={RING} pathLength={1} />
          <g ref={dotRef} transform={`translate(${start.x.toFixed(1)} ${start.y.toFixed(1)})`}>
            <g className="hero__flare">
              <circle r="120" fill="url(#hero-glow)" />
              <rect x="-260" y="-1.5" width="520" height="3" rx="1.5" fill="url(#hero-streak)" />
            </g>
            <circle className="hero__diamond" r={7} />
          </g>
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
