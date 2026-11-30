// Textos y datos de la página principal. Cambiad aquí precios, plazos o preguntas
// sin tocar los componentes.

export const hero = {
  kicker: 'Diseño y desarrollo web en Alicante',
  title: 'Webs hechas a mano para negocios que no esperan.',
  lead:
    'Diseñamos, programamos y cuidamos la web de tu negocio para que te encuentren en Google, te entiendan en cinco segundos y te reserven desde el móvil.',
}

export type Service = { name: string; text: string; from: string }

export const services: Service[] = [
  {
    name: 'Webs para negocios',
    text: 'Una web a medida, pensada primero para el móvil, que explica qué haces, dónde estás y cómo contactarte. Con textos revisados, SEO local y tu ficha de Google al día.',
    from: 'Desde 250 €',
  },
  {
    name: 'Reservas y pedidos',
    text: 'Conectamos la web con WhatsApp, tu agenda o tu sistema de reservas para que reservar o pedir cueste tres toques. Si todavía no usas ninguno, te ayudamos a elegir el que encaja.',
    from: 'Desde 1.890 €',
  },
  {
    name: 'Cuidado mensual',
    text: 'Alojamiento, copias de seguridad, cambios de horarios, precios y fotos, y un informe con las visitas y los contactos del mes. Sin permanencia.',
    from: 'Desde 39 €/mes',
  },
]

export const servicesExtra =
  'Para negocios que empiezan también diseñamos el logotipo y un kit básico de marca (desde 490 €) y rediseñamos webs que ya existen. Las tiendas online grandes llegarán más adelante: si necesitas una ya, te orientamos.'

/**
 * Marketing. Precios de partida propuestos: revisadlos antes de publicar.
 * stage = el momento del cliente que cubre cada servicio (va en orden: primero te encuentran, luego te eligen, luego vuelven).
 */
export type MarketingService = { stage: string; name: string; text: string; includes: string[]; from: string; note?: string }

export const marketing = {
  title: 'Marketing para que la web no se quede sola',
  lead:
    'Una web bonita que nadie visita no reserva mesas. Llevamos gente hasta ella desde Google, Instagram y anuncios, y cada mes te enseñamos qué ha traído cada cosa.',
  services: [
    {
      stage: 'Te encuentran',
      name: 'Google y SEO local',
      text: 'Para salir cuando alguien busca lo tuyo cerca: «arrocería en Alicante», «barbería abierta hoy».',
      includes: [
        'Ficha de Google completa: horarios, fotos, categorías y enlaces',
        'Las búsquedas reales de tu zona, aplicadas a la web',
        'Respuestas a reseñas y publicaciones en la ficha',
      ],
      from: 'Desde 150 €',
      note: 'Puesta a punto, pago único',
    },
    {
      stage: 'Te eligen',
      name: 'Redes sociales',
      text: 'Un Instagram que se parece a tu negocio y se mueve todas las semanas, sin que tengas que pensar qué subir.',
      includes: [
        'Plan de contenido y calendario cada mes',
        '8 publicaciones o Reels diseñados con tu marca',
        'Textos listos; tú apruebas antes de que salga nada',
      ],
      from: 'Desde 190 €/mes',
      note: 'Sin permanencia',
    },
    {
      stage: 'Vuelven y reservan',
      name: 'Anuncios en Instagram, Facebook y Google',
      text: 'Campañas para conseguir reservas, citas o mensajes, con un presupuesto que decides tú.',
      includes: [
        'Campaña montada y medida desde el primer día',
        'Ajustes semanales según lo que funciona',
        'Informe con lo que ha costado cada contacto',
      ],
      from: 'Desde 150 €/mes',
      note: 'El dinero de los anuncios lo pagas tú directamente a la plataforma',
    },
  ] as MarketingService[],
  report: {
    title: 'Lo que verás cada mes',
    items: [
      'Llamadas y mensajes de WhatsApp',
      'Reservas, citas o pedidos desde la web',
      'Visitas desde Google, Instagram y anuncios',
      'Cuánto ha costado cada contacto',
    ],
  },
  promise:
    'No prometemos seguidores ni ventas garantizadas: nadie honesto puede. Sí te prometemos claridad: qué hemos hecho, cuánto ha costado y qué ha traído.',
}

export type Step = { title: string; text: string; when: string }

export const steps: Step[] = [
  {
    title: 'Hablamos',
    text: 'Una llamada o un café en tu negocio, de unos 30 minutos y sin coste. Nos cuentas qué quieres conseguir y revisamos juntos tu web y tu ficha de Google.',
    when: 'Día 1',
  },
  {
    title: 'Propuesta cerrada',
    text: 'En 48 horas laborables te enviamos qué haremos, cuánto cuesta y cuándo estará. Si te encaja, empezamos con una señal del 50 %.',
    when: 'En 2 días',
  },
  {
    title: 'Diseño y desarrollo',
    text: 'Primero diseñamos la página principal en móvil y ordenador; cuando la apruebas, la programamos. Ves el avance en una dirección de prueba y tienes dos rondas de cambios.',
    when: 'De 2 a 5 semanas',
  },
  {
    title: 'Lanzamiento y cuidado',
    text: 'Publicamos con tu dominio, medimos visitas y contactos desde el primer día y te enseñamos a usarla. Si quieres, seguimos cuidándola cada mes.',
    when: 'Desde el lanzamiento',
  },
]

export type Plan = {
  name: string
  forWhom: string
  includes: string[]
  time: string
  price: number
}

export const plans: Plan[] = [
  {
    name: 'Web esencial',
    forWhom: 'Para empezar con buen pie.',
    includes: ['Una página a medida', 'WhatsApp, mapa y horarios', 'SEO local básico', 'Ficha de Google revisada'],
    time: '2 a 3 semanas',
    price: 250,
  },
  {
    name: 'Web de negocio',
    forWhom: 'Para explicar bien todo lo que haces.',
    includes: [
      'Hasta 6 secciones o páginas',
      'Textos trabajados contigo',
      'Formulario y medición sin cookies',
      'Velocidad comprobada con PageSpeed',
    ],
    time: '3 a 5 semanas',
    price: 1290,
  },
  {
    name: 'Web con reservas o pedidos',
    forWhom: 'Para que te reserven o te pidan desde el móvil.',
    includes: [
      'Todo lo de la web de negocio',
      'Reservas, citas o pedidos conectados',
      'Avisos por WhatsApp o email',
      'Formación para tu equipo',
    ],
    time: '4 a 6 semanas',
    price: 1890,
  },
]

export const carePlans = [
  { name: 'Cuidado', price: 39, text: 'Alojamiento, certificado SSL, copias de seguridad, vigilancia y 30 minutos de cambios al mes.' },
  {
    name: 'Cuidado plus',
    price: 79,
    text: 'Todo lo anterior, 2 horas de cambios, informe mensual y 2 publicaciones al mes en tu ficha de Google.',
  },
]

export const pricingNote =
  'Precios sin IVA. El dominio va aparte y suele costar entre 10 y 20 € al año; lo registramos a tu nombre.'

/** Oferta de lanzamiento: poned enabled en false cuando se agoten las plazas. */
export const launchOffer = {
  enabled: true,
  text: 'Precio de lanzamiento: un 20 % menos en nuestros tres primeros proyectos, a cambio de poder publicarlos como caso de estudio.',
}

export const commitments = [
  'Hablas siempre con quien diseña o programa tu web.',
  'Si estás en la zona de Alicante, vamos a tu local a conocer cómo trabajas.',
  'Precio cerrado y calendario por escrito antes de empezar.',
  'El dominio, los accesos y el contenido son tuyos.',
  'Antes de publicar, te enseñamos la velocidad de tu web medida con PageSpeed.',
  'El mantenimiento es mensual y sin permanencia.',
]

/** Poned el nombre (y, si queréis, la ruta de una foto en /public) cuando lo decidáis. */
export const team: { role: string; name: string | null; text: string }[] = [
  {
    role: 'Diseño, marca y comunicación',
    name: null,
    text: 'Da forma a la marca, diseña cada pantalla y prepara contigo los textos. Es quien te atiende cuando escribes.',
  },
  {
    role: 'Desarrollo',
    name: null,
    text: 'Programa la web, la conecta con tus reservas, tu WhatsApp o tus pedidos, y se asegura de que cargue rápido y no se caiga.',
  },
]

export const faqs: { q: string; a: string }[] = [
  {
    q: '¿Cuánto cuesta una web?',
    a: 'Depende de lo que necesites, pero publicamos los precios de partida: 250 € una web de una página, 1.290 € una web de negocio y 1.890 € una web con reservas o pedidos, sin IVA. Antes de empezar te damos un precio cerrado por escrito.',
  },
  {
    q: '¿Cuánto tardáis?',
    a: 'Entre dos y seis semanas según el proyecto. El calendario va en la propuesta y empieza a contar cuando tenemos tus textos y fotos. Si no los tienes, te ayudamos a prepararlos.',
  },
  {
    q: '¿Podré cambiar cosas yo mismo?',
    a: 'Con el plan de cuidado, los cambios del día a día (precios, horarios, fotos o platos) los hacemos nosotros en un máximo de 48 horas laborables. Si algo cambia muy a menudo, como una carta, podemos prepararte un panel sencillo para que lo edites tú.',
  },
  {
    q: '¿El dominio y la web serán míos?',
    a: 'Sí. Registramos el dominio a tu nombre y te damos todos los accesos. Si algún día quieres irte, te llevas la web.',
  },
  {
    q: '¿Trabajáis solo en Alicante?',
    a: 'Estamos en Alicante y nos gusta conocer los negocios en persona, pero trabajamos con clientes de toda España por videollamada.',
  },
  {
    q: 'Ya tengo una web, por ejemplo del Kit Digital. ¿Podéis mejorarla?',
    a: 'Sí. La revisamos sin coste y te decimos qué conservaríamos, qué cambiaríamos y cuánto costaría. A veces basta con arreglar la velocidad, los textos y la ficha de Google.',
  },
  {
    q: '¿Hay permanencia en el mantenimiento?',
    a: 'No. Es un pago mensual y puedes darte de baja cuando quieras avisando con un mes de antelación.',
  },
  {
    q: '¿Lleváis también las redes y los anuncios?',
    a: 'Sí. Llevamos Instagram, la ficha de Google y campañas en Instagram, Facebook y Google. El dinero de los anuncios lo pagas tú directamente a la plataforma, y cada mes te enseñamos qué ha traído. No garantizamos ventas, pero sí que sabrás en qué se ha ido cada euro.',
  },
  {
    q: '¿Hacéis tiendas online?',
    a: 'Hacemos catálogos y pedidos sencillos, por WhatsApp o con recogida en tienda. Las tiendas online grandes las incorporaremos más adelante; si necesitas una ya, te orientamos.',
  },
]

export const needs = [
  'Una web nueva',
  'Mejorar la web que ya tengo',
  'Reservas, citas o pedidos',
  'Logotipo e identidad',
  'Redes sociales o anuncios',
  'Todavía no lo sé',
]
