import { useEffect, useRef, useState } from 'react'
import { Logo } from './Logo'
import { site, whatsappLink } from '../site'
import { track } from '../lib/track'

const NAV = [
  { href: '/#clientes', label: 'Trabajo' },
  { href: '/#servicios', label: 'Servicios' },
  { href: '/#marketing', label: 'Marketing' },
  { href: '/#proceso', label: 'Proceso' },
  { href: '/#precios', label: 'Precios' },
  { href: '/#estudio', label: 'Estudio' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector<HTMLElement>('nav a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  function close(returnFocus = false) {
    setOpen(false)
    if (returnFocus) toggleRef.current?.focus()
  }

  return (
    <header className="site-header">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <div className="site-header__inner wrap">
        <a className="site-header__brand" href="/" aria-label="Célere, ir al inicio">
          <Logo variant="wordmark" title="" />
        </a>
        <nav className="site-nav" aria-label="Principal">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a
          className="btn btn--light btn--small site-header__cta"
          href="/#contacto"
          onClick={() => track('cta_click', { place: 'header' })}
        >
          Pedir presupuesto
        </a>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu-movil"
          onClick={() => setOpen(true)}
        >
          Menú
        </button>
      </div>

      <div id="menu-movil" ref={panelRef} className="mobile-menu" hidden={!open}>
        <div className="mobile-menu__top wrap">
          <span className="mobile-menu__logo">
            <Logo variant="wordmark" title="" />
          </span>
          <button type="button" className="menu-toggle menu-toggle--close" onClick={() => close(true)}>
            Cerrar
          </button>
        </div>
        <nav className="mobile-menu__nav wrap" aria-label="Menú móvil">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => close()}>
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a href="/#contacto" onClick={() => close()}>
                Contacto
              </a>
            </li>
          </ul>
        </nav>
        {site.whatsapp && (
          <div className="wrap">
            <a
              className="btn btn--light mobile-menu__wa"
              href={whatsappLink('Hola, Célere. Quiero información para la web de mi negocio.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', { place: 'menu' })}
            >
              Escribir por WhatsApp
            </a>
          </div>
        )}
      </div>
    </header>
  )
}
