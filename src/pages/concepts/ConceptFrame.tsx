import { useEffect, useRef, type ReactNode } from 'react'
import { Logo } from '../../components/Logo'
import { conceptPages } from '../../content/projects'
import { track } from '../../lib/track'

/** Franja de Célere encima de cada concepto: deja claro que el negocio es inventado. */
export function ConceptBar({ name, slug }: { name: string; slug: string }) {
  return (
    <div className="concept-bar">
      <a className="concept-bar__brand" href="/#trabajo" aria-label="Volver a la web de Célere">
        <Logo variant="wordmark" title="" />
      </a>
      <p className="concept-bar__text">
        <strong>{name}</strong> no existe: es un concepto de Célere. Aquí no se reserva ni se vende nada.
      </p>
      <a className="concept-bar__cta" href="/#contacto" onClick={() => track('cta_click', { place: `concepto-${slug}` })}>
        Quiero una web así
      </a>
    </div>
  )
}

/** Cierre de cada concepto, ya en la voz de Célere. */
export function ConceptFooter({ slug, children }: { slug: string; children: ReactNode }) {
  const others = conceptPages.filter((p) => p.slug !== slug)
  return (
    <footer className="concept-end">
      <div className="concept-end__inner">
        <Logo variant="wordmark" className="concept-end__logo" title="Célere" />
        <div className="concept-end__text">{children}</div>
        <div className="concept-end__links">
          <a className="btn btn--light" href="/#contacto" onClick={() => track('cta_click', { place: `concepto-fin-${slug}` })}>
            Pedir presupuesto
          </a>
          <a className="btn btn--ghost-light" href="/#trabajo">
            Volver al trabajo
          </a>
        </div>
        <nav aria-label="Otros proyectos" className="concept-end__more">
          <p>Otros proyectos</p>
          <ul>
            {others.map((p) => (
              <li key={p.slug}>
                <a href={p.href}>{p.name}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}

type SheetProps = { title: string; message: string; onClose: () => void; note?: string }

/** Hoja con el mensaje que recibiría el negocio. Nunca se envía nada. */
export function PageSheet({ title, message, onClose, note }: SheetProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [])
  return (
    <div className="page-sheet" role="dialog" aria-modal="false" aria-label={title}>
      <div className="page-sheet__card">
        <p className="page-sheet__title">{title}</p>
        <p className="page-sheet__bubble">{message}</p>
        <p className="page-sheet__note">
          {note ||
            'En una web real, este botón abre WhatsApp con el mensaje ya escrito. Esto es una demostración: no se envía nada.'}
        </p>
        <button ref={closeRef} type="button" className="page-sheet__close" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  )
}

/** Generador pseudoaleatorio con semilla: el servidor y el navegador dibujan lo mismo. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
