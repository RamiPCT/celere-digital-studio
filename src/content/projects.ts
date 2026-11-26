// Portfolio. Regla: nunca mezclar tipos. Un "real" exige cliente real y su permiso por escrito.
export type ProjectKind = 'real' | 'propio' | 'concepto'

export type ProjectId = 'sal' | 'nueve' | 'lumbre' | 'sitio'

export type Project = {
  id: ProjectId
  name: string
  sector: string
  kind: ProjectKind
  summary: string
  shows: string[]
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
  },
  {
    id: 'nueve',
    name: 'Barbería Nueve',
    sector: 'Barbería',
    kind: 'concepto',
    summary:
      'El cliente elige servicio, barbero y hora en menos de un minuto. Las horas ocupadas no se pueden pulsar, así que no hay llamadas para confirmar.',
    shows: ['Cita en tres pasos', 'Precios y duración claros', 'Confirmación al momento'],
  },
  {
    id: 'lumbre',
    name: 'Lumbre',
    sector: 'Tienda de cerámica',
    kind: 'concepto',
    summary:
      'Un catálogo pequeño con cesta, recogida en tienda o envío local, y el pedido entra por WhatsApp. Sin pasarela de pago ni comisiones por venta.',
    shows: ['Catálogo con cesta', 'Recogida o envío en Alicante', 'Pedido por WhatsApp'],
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
