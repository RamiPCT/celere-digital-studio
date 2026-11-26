import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { track } from './lib/track'
import './styles/index.css'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>
)

// En producción el HTML ya viene renderizado (prerender) y solo se "hidrata".
// En desarrollo (npm run dev) el contenedor está vacío y se renderiza desde cero.
if (container.firstElementChild) {
  hydrateRoot(container, app)
} else {
  container.textContent = ''
  createRoot(container).render(app)
}

// Visitas que llegan desde un enlace con UTM (bio de Instagram, anuncios, QR impresos).
const params = new URLSearchParams(window.location.search)
const utmSource = params.get('utm_source')
if (utmSource) track('campaign_visit', { source: utmSource, campaign: params.get('utm_campaign') || '-' })
