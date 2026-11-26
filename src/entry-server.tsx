// Entrada de servidor: solo se usa al compilar para generar el HTML de cada página (prerender).
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { headFor, routes } from './seo'
import { site } from './site'

export { routes }
export const siteUrl = site.url

export function render(path: string): { html: string; head: string } {
  const html = renderToString(
    <StrictMode>
      <App path={path} />
    </StrictMode>,
  )
  return { html, head: headFor(path) }
}
