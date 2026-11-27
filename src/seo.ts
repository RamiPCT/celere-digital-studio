import { formatPhone, site } from './site'
import { hero } from './content/home'

export type Route = { path: string; file?: string; title: string; description: string; noindex?: boolean }

export const routes: Route[] = [
  {
    path: '/',
    title: 'Célere | Diseño y desarrollo web en Alicante',
    description:
      'Estudio de diseño y desarrollo web en Alicante: webs a medida, rápidas y con reservas para restaurantes, barberías y comercios. Desde 350 € + IVA.',
  },
  {
    path: '/trabajo/sal-de-roca',
    title: 'Sal de Roca, concepto de web para una arrocería | Célere',
    description: 'Concepto de Célere con un restaurante inventado: carta con alérgenos, arroz del día y reserva por WhatsApp.',
    noindex: true,
  },
  {
    path: '/trabajo/barberia-nueve',
    title: 'Barbería Nueve, concepto de web para una barbería | Célere',
    description: 'Concepto de Célere con una barbería inventada: servicios con precio, cita en tres pasos y tarjeta de fidelidad.',
    noindex: true,
  },
  {
    path: '/trabajo/lumbre',
    title: 'Lumbre, concepto de web para una tienda de cerámica | Célere',
    description: 'Concepto de Célere con una tienda inventada: catálogo con esmaltes, cesta, pedido por WhatsApp y talleres.',
    noindex: true,
  },
  {
    path: '/trabajo/munecos',
    title: 'Los muñecos de Célere, un juego en la web | Célere',
    description: 'Atrapa el código que tiran los avioncitos antes de que caiga sobre los muñecos. Un juego en canvas, sin librerías.',
  },
  {
    path: '/aviso-legal',
    title: 'Aviso legal | Célere',
    description: 'Datos del titular y condiciones de uso de la web de Célere Digital Studio.',
  },
  {
    path: '/privacidad',
    title: 'Política de privacidad | Célere',
    description: 'Cómo tratamos los datos que nos envías a través de la web, WhatsApp o email.',
  },
  {
    path: '/cookies',
    title: 'Política de cookies | Célere',
    description: 'Esta web no usa cookies propias ni de terceros.',
  },
  {
    path: '/404',
    file: '404.html',
    title: 'Página no encontrada | Célere',
    description: 'La página que buscas no existe.',
    noindex: true,
  },
]

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function structuredData(): string {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${site.url}/#estudio`,
    name: site.fullName,
    alternateName: site.name,
    description: hero.lead,
    url: `${site.url}/`,
    logo: `${site.url}/icon-512.png`,
    image: `${site.url}/og.png`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: 'ES',
    },
    areaServed: [
      { '@type': 'City', name: 'Alicante' },
      { '@type': 'Country', name: 'España' },
    ],
    sameAs: [site.instagram],
    priceRange: '€€',
    knowsLanguage: 'es',
  }
  if (site.whatsapp) data.telephone = formatPhone(site.whatsapp)
  if (site.email) data.email = site.email
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function headFor(path: string): string {
  const route = routes.find((r) => r.path === path) || routes[routes.length - 1]
  const url = `${site.url}${route.path === '/' ? '/' : route.path}`
  const tags = [
    `<title>${escapeAttr(route.title)}</title>`,
    `<meta name="description" content="${escapeAttr(route.description)}" />`,
    route.noindex
      ? '<meta name="robots" content="noindex" />'
      : `<link rel="canonical" href="${escapeAttr(url)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="es_ES" />',
    `<meta property="og:site_name" content="${escapeAttr(site.fullName)}" />`,
    `<meta property="og:title" content="${escapeAttr(route.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(route.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    `<meta property="og:image" content="${escapeAttr(`${site.url}/og.png`)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="Célere Digital Studio: diseño y desarrollo web en Alicante" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ]
  if (route.path === '/') tags.push(`<script type="application/ld+json">${structuredData()}</script>`)
  return tags.join('\n    ')
}
