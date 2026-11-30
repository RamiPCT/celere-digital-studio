// Datos del estudio en un solo sitio. Lo que depende del entorno se lee de variables VITE_*.
const env = import.meta.env

const DEFAULT_URL = 'https://celere-digital-studio.vercel.app'

export const site = {
  name: 'Célere',
  fullName: 'Célere Digital Studio',
  url: (env.VITE_SITE_URL || DEFAULT_URL).replace(/\/+$/, ''),
  city: 'Alicante',
  region: 'Comunidad Valenciana',
  whatsapp: (env.VITE_WHATSAPP_PHONE || '').replace(/\D/g, ''),
  email: (env.VITE_CONTACT_EMAIL || 'celeredigitalstudio@gmail.com').trim(),
  instagram: 'https://www.instagram.com/celeredigitalstudio/',
  instagramHandle: '@celeredigitalstudio',
} as const

/** +34 632 90 84 22 → formato legible para números españoles; otros, tal cual con +. */
export function formatPhone(digits: string): string {
  if (/^34\d{9}$/.test(digits)) {
    const n = digits.slice(2)
    return `+34 ${n.slice(0, 3)} ${n.slice(3, 5)} ${n.slice(5, 7)} ${n.slice(7)}`
  }
  return digits ? `+${digits}` : ''
}

export function whatsappLink(text: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`
}
