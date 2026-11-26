// Portfolio. Regla: nunca mezclar tipos. Un "real" exige cliente real y su permiso por escrito.
export type ProjectKind = 'real' | 'propio' | 'concepto'

export type ProjectId = 'sal' | 'nueve' | 'lumbre' | 'munecos' | 'sitio'

export type Project = {
  id: ProjectId
  name: string
  sector: string
  kind: ProjectKind
  summary: string
  shows: string[]
  /** Página completa del proyecto, si la tiene. */
  href?: string
  hrefLabel?: string
}

export const kindLabel: Record<ProjectKind, string> = {
  real: 'Proyecto real para un cliente',
  propio: 'Proyecto propio',
  concepto: 'Concepto con un negocio ficticio',
}

export const projects: Project[] = [
  {
    id: 'sal',
    name: 'Sal de Roca',
    sector: 'Arrocería',
    kind: 'concepto',
    summary:
      'La carta se lee sin descargar un PDF y la reserva llega al restaurante como un WhatsApp ya escrito: día, hora y número de personas.',
    shows: ['Carta por secciones', 'Reserva por WhatsApp', 'Horarios siempre visibles'],
    href: '/trabajo/sal-de-roca',
    hrefLabel: 'Ver la web completa',
  },
  {
    id: 'nueve',
    name: 'Barbería Nueve',
    sector: 'Barbería',
    kind: 'concepto',
    summary:
      'El cliente elige servicio, barbero y hora en menos de un minuto. Las horas ocupadas no se pueden pulsar, así que no hay llamadas para confirmar.',
    shows: ['Cita en tres pasos', 'Precios y duración claros', 'Confirmación al momento'],
    href: '/trabajo/barberia-nueve',
    hrefLabel: 'Ver la web completa',
  },
  {
    id: 'lumbre',
    name: 'Lumbre',
    sector: 'Tienda de cerámica',
    kind: 'concepto',
    summary:
      'Un catálogo pequeño con cesta, recogida en tienda o envío local, y el pedido entra por WhatsApp. Sin pasarela de pago ni comisiones por venta.',
    shows: ['Catálogo con cesta', 'Recogida o envío en Alicante', 'Pedido por WhatsApp'],
    href: '/trabajo/lumbre',
    hrefLabel: 'Ver la web completa',
  },
  {
    id: 'munecos',
    name: 'Los muñecos',
    sector: 'Juego en la web',
    kind: 'propio',
    summary:
      'Dos modos: salva a los muñecos atrapando el código que les tiran los avioncitos, o pilota tú el avión e intenta cazarlos mientras esquivan. Con el móvil, inclínalo y se mueven.',
    shows: ['Dos modos de juego', 'Giroscopio del móvil', 'Dibujado en canvas, sin librerías'],
    href: '/trabajo/munecos',
    hrefLabel: 'Jugar a pantalla completa',
  },
  {
    id: 'sitio',
    name: 'Esta web',
    sector: 'Estudio Célere',
    kind: 'propio',
    summary:
      'La hemos diseñado y programado nosotros, con el mismo método que usamos con los clientes: HTML completo desde el servidor, tipografías propias y nada de cookies.',
    shows: ['Prerenderizada', 'Sin cookies ni terceros', 'Accesible con teclado'],
  },
]

/** Páginas completas de los proyectos, para enlazarlas entre sí. */
export const conceptPages = [
  { slug: 'sal-de-roca', name: 'Sal de Roca', href: '/trabajo/sal-de-roca' },
  { slug: 'barberia-nueve', name: 'Barbería Nueve', href: '/trabajo/barberia-nueve' },
  { slug: 'lumbre', name: 'Lumbre', href: '/trabajo/lumbre' },
  { slug: 'munecos', name: 'Los muñecos', href: '/trabajo/munecos' },
]
