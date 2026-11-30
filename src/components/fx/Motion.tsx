import { useEffect } from 'react'

// Capa de movimiento de la portada, hecha a mano (sin GSAP ni Lenis): scroll suave, títulos que se
// revelan por palabras, proceso en horizontal fijado al scroll, cursor propio y botones magnéticos.
// Todo es mejora progresiva: sin JavaScript o con «reducir movimiento» la página queda igual que antes.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = () => window.matchMedia('(pointer: fine) and (hover: hover)').matches

/** Scroll suave con inercia para rueda de ratón. Devuelve la función para limpiar. */
function smoothScroll(onFrame: () => void) {
  const root = document.documentElement
  root.classList.add('fx-smooth')
  let current = window.scrollY
  let target = current
  let raf = 0
  const max = () => root.scrollHeight - window.innerHeight
  const tick = () => {
    current += (target - current) * 0.11
    if (Math.abs(target - current) < 0.5) current = target
    window.scrollTo(0, current)
    onFrame()
    raf = current === target ? 0 : requestAnimationFrame(tick)
  }
  const go = (y: number) => {
    target = Math.max(0, Math.min(max(), y))
    if (!raf) raf = requestAnimationFrame(tick)
  }
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.defaultPrevented) return
    // Deja en paz las zonas con scroll propio (menús, modales, el juego).
    const el = e.target as HTMLElement | null
    if (el?.closest('[data-native-scroll], dialog, .modal, textarea, select')) return
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const oy = getComputedStyle(n).overflowY
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return
    }
    e.preventDefault()
    if (!raf) current = target = window.scrollY
    go(target + (e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY))
  }
  // Teclado, barra de scroll o búsqueda: sincroniza sin pelear.
  const onScroll = () => {
    if (!raf) current = target = window.scrollY
    onFrame()
  }
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
    const id = a.getAttribute('href')!.slice(1)
    const dest = id ? document.getElementById(id) : null
    if (!dest) return
    e.preventDefault()
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
    current = window.scrollY
    go(dest.getBoundingClientRect().top + window.scrollY - offset)
    history.pushState(null, '', `#${id}`)
    dest.setAttribute('tabindex', dest.getAttribute('tabindex') ?? '-1')
    dest.focus({ preventScroll: true })
  }
  window.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('click', onClick)
  return () => {
    cancelAnimationFrame(raf)
    root.classList.remove('fx-smooth')
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('click', onClick)
  }
}

/** Parte los títulos en palabras y las levanta una a una al entrar en pantalla. */
function revealTitles() {
  const titles = Array.from(document.querySelectorAll<HTMLElement>('.section-title, .marketing__lead-title'))
  const done: HTMLElement[] = []
  for (const title of titles) {
    if (title.dataset.split) continue
    const label = title.textContent ?? ''
    const words = label.split(/(\s+)/)
    title.dataset.split = '1'
    title.setAttribute('aria-label', label.trim())
    title.textContent = ''
    let i = 0
    for (const w of words) {
      if (/^\s+$/.test(w)) {
        title.append(w)
        continue
      }
      if (!w) continue
      const outer = document.createElement('span')
      outer.className = 'fx-word'
      outer.setAttribute('aria-hidden', 'true')
      const inner = document.createElement('span')
      inner.textContent = w
      inner.style.transitionDelay = `${i * 55}ms`
      outer.append(inner)
      title.append(outer)
      i++
    }
    title.classList.add('fx-split')
    done.push(title)
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-in')
        io.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  )
  done.forEach((t) => io.observe(t))
  return () => io.disconnect()
}

/** El proceso se queda fijo y los pasos pasan en horizontal mientras haces scroll (solo escritorio). */
function pinProcess() {
  const section = document.querySelector<HTMLElement>('.process')
  const list = section?.querySelector<HTMLElement>('.process__steps')
  if (!section || !list) return { update: () => {}, cleanup: () => {} }
  const mq = window.matchMedia('(min-width: 64rem)')
  let distance = 0
  const measure = () => {
    if (!mq.matches) {
      section.classList.remove('process--h')
      section.style.removeProperty('--pin-h')
      list.style.transform = ''
      distance = 0
      return
    }
    section.classList.add('process--h')
    list.style.transform = ''
    distance = Math.max(0, list.scrollWidth - list.clientWidth)
    section.style.setProperty('--pin-h', `${distance}px`)
    update()
  }
  const update = () => {
    if (!distance) return
    const top = section.getBoundingClientRect().top
    const p = Math.min(1, Math.max(0, -top / distance))
    list.style.transform = `translate3d(${(-p * distance).toFixed(1)}px,0,0)`
    section.style.setProperty('--pin-p', p.toFixed(3))
  }
  const ro = new ResizeObserver(measure)
  ro.observe(section)
  mq.addEventListener('change', measure)
  measure()
  return {
    update,
    cleanup: () => {
      ro.disconnect()
      mq.removeEventListener('change', measure)
      section.classList.remove('process--h')
      list.style.transform = ''
    },
  }
}

/** Cursor propio (punto + aro) y botones que se dejan atraer por el ratón. */
function cursor() {
  const root = document.documentElement
  const dot = document.createElement('div')
  const ring = document.createElement('div')
  dot.className = 'fx-cursor fx-cursor--dot'
  ring.className = 'fx-cursor fx-cursor--ring'
  dot.setAttribute('aria-hidden', 'true')
  ring.setAttribute('aria-hidden', 'true')
  document.body.append(dot, ring)
  root.classList.add('fx-cursor-on')
  const pos = { x: -100, y: -100 }
  const lag = { x: -100, y: -100 }
  let raf = 0
  let magnet: HTMLElement | null = null
  const tick = () => {
    lag.x += (pos.x - lag.x) * 0.2
    lag.y += (pos.y - lag.y) * 0.2
    dot.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`
    ring.style.transform = `translate3d(${lag.x}px,${lag.y}px,0)`
    raf = Math.abs(pos.x - lag.x) + Math.abs(pos.y - lag.y) > 0.3 ? requestAnimationFrame(tick) : 0
  }
  const release = () => {
    if (!magnet) return
    magnet.style.transform = ''
    magnet = null
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pos.x = e.clientX
    pos.y = e.clientY
    root.classList.add('fx-cursor-visible')
    if (!raf) raf = requestAnimationFrame(tick)
    const el = e.target as HTMLElement | null
    const text = el?.closest('input, textarea, select, [contenteditable="true"]')
    const hot = !text && el?.closest('a, button, summary, label, [role="button"]')
    ring.classList.toggle('is-hot', !!hot)
    root.classList.toggle('fx-cursor-text', !!text)
    const m = el?.closest<HTMLElement>('.btn, .site-header__cta')
    if (m !== magnet) release()
    if (m) {
      magnet = m
      const r = m.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      m.style.transform = `translate3d(${(dx * 0.22).toFixed(1)}px,${(dy * 0.3).toFixed(1)}px,0)`
    }
  }
  const onLeave = () => {
    root.classList.remove('fx-cursor-visible')
    release()
  }
  const onDown = () => ring.classList.add('is-down')
  const onUp = () => ring.classList.remove('is-down')
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  window.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  return () => {
    cancelAnimationFrame(raf)
    release()
    dot.remove()
    ring.remove()
    root.classList.remove('fx-cursor-on', 'fx-cursor-visible', 'fx-cursor-text')
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointerup', onUp)
  }
}

/** Activa la capa de movimiento mientras la portada está montada. */
export function useHomeMotion() {
  useEffect(() => {
    document.documentElement.classList.add('fx')
    if (reduced()) return () => document.documentElement.classList.remove('fx')
    const cleanups: (() => void)[] = [revealTitles()]
    const pin = pinProcess()
    cleanups.push(pin.cleanup)
    const onScroll = () => pin.update()
    window.addEventListener('scroll', onScroll, { passive: true })
    cleanups.push(() => window.removeEventListener('scroll', onScroll))
    if (finePointer()) {
      cleanups.push(smoothScroll(pin.update))
      cleanups.push(cursor())
    }
    return () => {
      cleanups.forEach((fn) => fn())
      document.documentElement.classList.remove('fx')
    }
  }, [])
}
