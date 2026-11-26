import { useEffect, useState } from 'react'
import { site, whatsappLink } from '../site'
import { track } from '../lib/track'

/** Barra fija en móvil: aparece al dejar atrás la portada y se esconde al llegar al formulario. */
export function MobileBar() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.querySelector('.hero')
    const contact = document.getElementById('contacto')
    if (!hero || !contact || typeof IntersectionObserver === 'undefined') return
    let heroVisible = true
    let contactVisible = false
    const update = () => setVisible(!heroVisible && !contactVisible)
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroVisible = entry.isIntersecting
        if (entry.target === contact) contactVisible = entry.isIntersecting
      }
      update()
    })
    observer.observe(hero)
    observer.observe(contact)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="mobile-bar" data-visible={visible} aria-hidden={!visible}>
      {site.whatsapp && (
        <a
          className="btn btn--ghost-light"
          href={whatsappLink('Hola, Célere. Quiero información para la web de mi negocio.')}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={visible ? 0 : -1}
          onClick={() => track('whatsapp_click', { place: 'mobile_bar' })}
        >
          WhatsApp
        </a>
      )}
      <a className="btn btn--light" href="#contacto" tabIndex={visible ? 0 : -1}>
        Pedir presupuesto
      </a>
    </div>
  )
}
