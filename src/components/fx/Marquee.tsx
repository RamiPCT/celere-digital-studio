import { useEffect, useRef } from 'react'

// Banda de texto gigante que corre sola y se acelera con la velocidad del scroll.
const WORDS = ['Webs', 'Google', 'Instagram', 'Anuncios', 'Reservas']

function Ring() {
  return (
    <svg className="marquee__ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d="M78.5 21.5A40 40 0 1 0 80.6 75.7" />
      <circle cx="84" cy="34" r="5" />
    </svg>
  )
}

export function Marquee() {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let x = 0
    let last = window.scrollY
    let boost = 0
    let raf = 0
    let visible = false
    const loop = () => {
      const y = window.scrollY
      boost += (Math.min(60, Math.abs(y - last)) - boost) * 0.1
      const dir = y >= last ? 1 : -1
      last = y
      const half = track.scrollWidth / 2
      x -= (0.6 + boost * 0.35) * dir
      if (x <= -half) x += half
      if (x > 0) x -= half
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${(-boost * 0.18 * dir).toFixed(2)}deg)`
      raf = visible ? requestAnimationFrame(loop) : 0
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(loop)
    })
    io.observe(track.parentElement!)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  const row = WORDS.flatMap((w) => [
    <span key={w} className="marquee__word">
      {w}
    </span>,
    <Ring key={`${w}-r`} />,
  ])

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track" ref={trackRef}>
        {row}
        {WORDS.flatMap((w) => [
          <span key={`b-${w}`} className="marquee__word">
            {w}
          </span>,
          <Ring key={`b-${w}-r`} />,
        ])}
      </div>
    </div>
  )
}
