import { Logo } from './Logo'
import { formatPhone, site, whatsappLink } from '../site'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__brand">
          <Logo variant="full" title="Célere Digital Studio" />
          <p>Estudio de diseño y desarrollo web en Alicante.</p>
        </div>
        <div>
          <h2 className="site-footer__title">Contacto</h2>
          <ul>
            {site.whatsapp && (
              <li>
                <a href={whatsappLink('Hola, Célere.')} target="_blank" rel="noopener noreferrer">
                  WhatsApp {formatPhone(site.whatsapp)}
                </a>
              </li>
            )}
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
            )}
            <li>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                Instagram {site.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="site-footer__title">Legal</h2>
          <ul>
            <li>
              <a href="/aviso-legal">Aviso legal</a>
            </li>
            <li>
              <a href="/privacidad">Privacidad</a>
            </li>
            <li>
              <a href="/cookies">Cookies</a>
            </li>
          </ul>
        </div>
      </div>
      <p className="wrap site-footer__copy">© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Célere Digital Studio. Hecho a mano en Alicante.</p>
    </footer>
  )
}
