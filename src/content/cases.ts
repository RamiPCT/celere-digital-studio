// Casos reales: negocios de verdad que trabajan con lo que hicimos. Solo datos comprobados:
// nada de cifras de resultados ni testimonios que el cliente no haya dado por escrito.

export type CaseShot = { src: string; alt: string; label: string }

export type ClientCase = {
  id: 'fogon' | 'natalia'
  name: string
  sector: string
  place: string
  status?: string
  intro: string
  start: string
  built: string[]
  daily: string
  includes: string[]
  phone: CaseShot[]
  desktop: CaseShot
  href?: string
  hrefLabel?: string
  accent: string
}

export const cases: ClientCase[] = [
  {
    id: 'fogon',
    name: 'El Fogón',
    sector: 'Bar de barrio',
    place: 'Alicante',
    status: 'Abierto desde el 12 de diciembre de 2026',
    intro:
      'Un bar que abría en diciembre y necesitaba salir con todo listo el primer día: imagen, carta, web y un sistema para la sala. Lo hicimos todo nosotros, del logotipo al TPV.',
    start:
      'Un bar de barrio cuidado, con precios de barrio, que necesitaba que la gente encontrara la carta, reservara sin llamar y que la sala, la cocina y la caja funcionaran con un solo sistema.',
    built: [
      'Logotipo, carta y piezas gráficas del local.',
      'Web en castellano e inglés con la carta completa, siempre al día.',
      'Reservas sobre el plano real de mesas: el cliente elige mesa y hora y lo confirma por WhatsApp.',
      'Pedido desde la mesa con un QR y un timbre para llamar al camarero.',
      'TPV propio en pantalla táctil, con impresora de comandas y cajón, y pantalla para cocina.',
    ],
    daily:
      'Las reservas y los pedidos entran ordenados, la cocina ve cada comanda al momento y la caja se cierra desde el mismo sistema.',
    includes: ['Marca y carta', 'Web bilingüe', 'Reservas por plano', 'Pedidos con QR', 'TPV con impresora', 'Cocina en pantalla'],
    phone: [
      { src: '/trabajo/clientes/fogon-m-home.webp', alt: 'Portada de la web de El Fogón en el móvil, con el caballo dorado y los botones de reservar y ver la carta', label: 'Portada' },
      { src: '/trabajo/clientes/fogon-m-reservar.webp', alt: 'Plano de mesas de El Fogón, con la barra y las mesas numeradas', label: 'Plano de mesas' },
      { src: '/trabajo/clientes/fogon-m-carta.webp', alt: 'Carta de El Fogón en el móvil, con platos, descripciones y precios', label: 'Carta' },
    ],
    desktop: { src: '/trabajo/clientes/fogon-d-home.webp', alt: 'Portada de la web de El Fogón en un ordenador', label: 'Escritorio' },
    href: 'https://elfogonalicante.es',
    hrefLabel: 'Visitar elfogonalicante.es',
    accent: '#c8a45d',
  },
  {
    id: 'natalia',
    name: 'Natalia Maldonado',
    sector: 'Dermatocosmiatría y peluquería',
    place: 'San Antonio de Padua, Buenos Aires',
    status: 'También atiende online: tratamientos a distancia para clientas de España',
    intro:
      'Una especialista en piel y cabello que quería que sus clientas reservaran solas, a cualquier hora, sin perder el trato personal de su consulta.',
    start:
      'Elegir tratamiento no es fácil si no conoces los nombres. La web tenía que ayudar a elegir antes de reservar y dejarle a Natalia los turnos ya ordenados.',
    built: [
      'Identidad con monograma propio y un diseño a la altura de su consulta.',
      'Catálogo de tratamientos con filtros: facial, mirada, capilar y online.',
      'Diagnóstico express: cuatro preguntas que sugieren por dónde empezar.',
      'Reserva en cuatro pasos (tratamiento, día, horario y datos) que se confirma por WhatsApp.',
      'Consejos de cuidado y preguntas frecuentes para resolver dudas antes del turno.',
    ],
    daily:
      'Las clientas llegan sabiendo qué se van a hacer y los turnos entran por escrito, sin idas y vueltas de mensajes.',
    includes: ['Reservas online', 'Diagnóstico guiado', 'Catálogo con filtros', 'Confirmación por WhatsApp', 'Proyecto internacional'],
    phone: [
      { src: '/trabajo/clientes/nat-m-home.webp', alt: 'Portada de la web de Natalia Maldonado en el móvil: «Tu piel, en su mejor versión»', label: 'Portada' },
      { src: '/trabajo/clientes/nat-m-res.webp', alt: 'Reserva online en cuatro pasos en la web de Natalia Maldonado', label: 'Reserva' },
      { src: '/trabajo/clientes/nat-m-diag.webp', alt: 'Diagnóstico express con preguntas para elegir tratamiento', label: 'Diagnóstico' },
      { src: '/trabajo/clientes/nat-m-trat.webp', alt: 'Catálogo de tratamientos con filtros por tipo', label: 'Tratamientos' },
    ],
    desktop: { src: '/trabajo/clientes/nat-d-res.webp', alt: 'Reserva online de Natalia Maldonado en un ordenador', label: 'Escritorio' },
    accent: '#d9b46a',
  },
]
