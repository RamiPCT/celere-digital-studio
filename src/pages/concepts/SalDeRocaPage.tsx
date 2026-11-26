import { useEffect, useMemo, useState } from 'react'
import { ConceptBar, ConceptFooter, PageSheet, euro, seeded } from './ConceptFrame'

// Concepto: arrocería inventada. Ningún nombre, precio ni dirección corresponde a un negocio real.

type Allergen = 'gluten' | 'crustaceos' | 'moluscos' | 'pescado' | 'lacteos' | 'huevo' | 'frutos-secos'
type Dish = { name: string; desc: string; price: number; tags: Allergen[]; vegan?: boolean; rice?: boolean }
type Section = { id: string; title: string; note?: string; dishes: Dish[] }

const ALLERGEN_LABEL: Record<Allergen, string> = {
  gluten: 'gluten',
  crustaceos: 'crustáceos',
  moluscos: 'moluscos',
  pescado: 'pescado',
  lacteos: 'lácteos',
  huevo: 'huevo',
  'frutos-secos': 'frutos secos',
}

const CARTA: Section[] = [
  {
    id: 'empezar',
    title: 'Para empezar',
    dishes: [
      { name: 'Tellinas a la plancha', desc: 'Con limón y perejil.', price: 12, tags: ['moluscos'] },
      { name: 'Tomate de la huerta', desc: 'Cebolla tierna, aceite de la Vega Baja y salazones.', price: 9.5, tags: ['pescado'] },
      { name: 'Croquetas de pescado', desc: 'Seis unidades, hechas cada mañana.', price: 8, tags: ['gluten', 'pescado', 'lacteos', 'huevo'] },
      { name: 'Pulpo a la brasa', desc: 'Patata asada y pimentón de la Vera.', price: 16, tags: ['moluscos'] },
      { name: 'Coca de verduras', desc: 'Pimiento, berenjena y cebolla asados al horno de leña.', price: 7.5, tags: ['gluten'], vegan: true },
    ],
  },
  {
    id: 'secos',
    title: 'Arroces secos',
    note: 'Precio por persona. Mínimo dos raciones. Tardan unos 20 minutos: puedes dejarlo encargado al reservar.',
    dishes: [
      { name: 'Arroz a banda', desc: 'Fumet de pescado de roca y alioli de la casa.', price: 16.5, tags: ['pescado', 'huevo'], rice: true },
      { name: 'Arroz negro', desc: 'Sepia y su tinta, con alioli.', price: 17, tags: ['moluscos', 'huevo'], rice: true },
      { name: 'Arroz del senyoret', desc: 'Todo pelado: gamba, sepia y rape.', price: 19, tags: ['crustaceos', 'moluscos', 'pescado'], rice: true },
      { name: 'Arroz con costra', desc: 'El de Elche: embutido, garbanzos y huevo al horno.', price: 17.5, tags: ['huevo'], rice: true },
      { name: 'Arroz de verduras', desc: 'Alcachofa, judía verde y ñora.', price: 15, tags: [], vegan: true, rice: true },
    ],
  },
  {
    id: 'melosos',
    title: 'Melosos y caldosos',
    note: 'Precio por persona. Mínimo dos raciones.',
    dishes: [
      { name: 'Meloso de bogavante', desc: 'Medio bogavante por persona.', price: 26, tags: ['crustaceos'], rice: true },
      { name: 'Caldoso de rape y almejas', desc: 'Con caldo de morralla y un punto de guindilla.', price: 21, tags: ['pescado', 'moluscos'], rice: true },
    ],
  },
  {
    id: 'postres',
    title: 'Postres',
    dishes: [
      { name: 'Turrón helado', desc: 'Con almendra marcona tostada.', price: 6, tags: ['frutos-secos', 'lacteos', 'huevo'] },
      { name: 'Flan de la abuela', desc: 'Huevo, leche y caramelo. Nada más.', price: 5.5, tags: ['huevo', 'lacteos'] },
      { name: 'Naranja con canela', desc: 'Naranja de temporada, aceite y canela.', price: 5, tags: [], vegan: true },
    ],
  },
]

const FILTERS = [
  { id: 'sin-gluten', label: 'Sin gluten' },
  { id: 'sin-marisco', label: 'Sin marisco' },
  { id: 'sin-lacteos', label: 'Sin lácteos' },
  { id: 'vegano', label: 'Vegano' },
] as const
type FilterId = (typeof FILTERS)[number]['id']

function passes(d: Dish, active: FilterId[]) {
  return active.every((f) => {
    if (f === 'sin-gluten') return !d.tags.includes('gluten')
    if (f === 'sin-marisco') return !d.tags.includes('crustaceos') && !d.tags.includes('moluscos')
    if (f === 'sin-lacteos') return !d.tags.includes('lacteos')
    return !!d.vegan
  })
}

// Domingo = 0 … sábado = 6, como Date.getDay(). El lunes cerramos.
const WEEK = [
  { day: 'Domingo', rice: 'Arroz a banda' },
  { day: 'Lunes', rice: null },
  { day: 'Martes', rice: 'Arroz con costra' },
  { day: 'Miércoles', rice: 'Arroz de verduras' },
  { day: 'Jueves', rice: 'Arroz negro' },
  { day: 'Viernes', rice: 'Arroz del senyoret' },
  { day: 'Sábado', rice: 'Meloso de bogavante' },
]
const WEEK_ORDER = [2, 3, 4, 5, 6, 0, 1]

const BOOK_DAYS = ['Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const LUNCH = ['13:30', '14:00', '14:30', '15:00']
const DINNER = ['20:30', '21:00', '21:30', '22:00']
const hasDinner = (day: string) => day === 'Viernes' || day === 'Sábado'
const RICES = CARTA.flatMap((s) => s.dishes).filter((d) => d.rice)

/** La paellera vista desde arriba. Los granos salen de una semilla fija. */
function Paellera() {
  const grains = useMemo(() => {
    const rnd = seeded(7)
    return Array.from({ length: 240 }, () => {
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(rnd()) * 196
      return { x: 250 + Math.cos(a) * r, y: 250 + Math.sin(a) * r, rot: rnd() * 180, tone: rnd() }
    })
  }, [])
  const strips = [20, 75, 140, 205, 260, 320]
  return (
    <svg className="sal-pan" viewBox="0 0 500 500" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sal-rice-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f2c14e" />
          <stop offset="78%" stopColor="#e4a51e" />
          <stop offset="94%" stopColor="#a8661a" />
          <stop offset="100%" stopColor="#6e3d12" />
        </radialGradient>
      </defs>
      <ellipse cx="18" cy="250" rx="22" ry="12" fill="#1d2023" />
      <ellipse cx="482" cy="250" rx="22" ry="12" fill="#1d2023" />
      <circle cx="250" cy="250" r="232" fill="#1d2023" />
      <circle cx="250" cy="250" r="216" fill="#2b2f33" />
      <g className="sal-pan__food">
        <circle cx="250" cy="250" r="206" fill="url(#sal-rice-grad)" />
        {grains.map((g, i) => (
          <ellipse
            key={i}
            cx={g.x.toFixed(1)}
            cy={g.y.toFixed(1)}
            rx="5.2"
            ry="2.3"
            transform={`rotate(${g.rot.toFixed(0)} ${g.x.toFixed(1)} ${g.y.toFixed(1)})`}
            fill={g.tone > 0.82 ? '#a8661a' : g.tone > 0.5 ? '#f6d27a' : '#eab43a'}
          />
        ))}
        {strips.map((deg) => (
          <rect
            key={deg}
            x="236"
            y="96"
            width="20"
            height="74"
            rx="9"
            fill="#9c2f1d"
            transform={`rotate(${deg} 250 250)`}
          />
        ))}
        <g transform="rotate(32 250 250)">
          <path d="M250 330 a46 46 0 0 1 46 46 h-92 a46 46 0 0 1 46 -46z" fill="#e8e26a" transform="rotate(180 250 353)" />
          <path d="M250 340 a32 32 0 0 1 32 32 h-64 a32 32 0 0 1 32 -32z" fill="#f4f1b0" transform="rotate(180 250 356)" />
        </g>
      </g>
    </svg>
  )
}

export function SalDeRocaPage() {
  const [filters, setFilters] = useState<FilterId[]>([])
  const [today, setToday] = useState<number | null>(null)
  const [day, setDay] = useState('Sábado')
  const [time, setTime] = useState('14:00')
  const [people, setPeople] = useState(4)
  const [rice, setRice] = useState('')
  const [zone, setZone] = useState<'terraza' | 'dentro'>('terraza')
  const [highchair, setHighchair] = useState(false)
  const [sheet, setSheet] = useState(false)

  // El día de hoy solo se conoce en el navegador: así el HTML del servidor no depende de la fecha.
  useEffect(() => setToday(new Date().getDay()), [])

  const toggle = (id: FilterId) => setFilters((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))
  const shown = CARTA.map((s) => ({ ...s, dishes: s.dishes.filter((d) => passes(d, filters)) }))
  const count = shown.reduce((n, s) => n + s.dishes.length, 0)

  const times = hasDinner(day) ? [...LUNCH, ...DINNER] : LUNCH
  const pickDay = (d: string) => {
    setDay(d)
    if (!hasDinner(d) && DINNER.includes(time)) setTime('14:00')
  }
  const riceOk = people >= 2
  const message =
    `Hola, Sal de Roca. Quiero reservar mesa para ${people} ${people === 1 ? 'persona' : 'personas'} el ${day.toLowerCase()} a las ${time}, ` +
    `${zone === 'terraza' ? 'en la terraza' : 'dentro'} si puede ser.` +
    (rice && riceOk ? ` Dejamos encargado un ${rice.toLowerCase()} para ${people}.` : '') +
    (highchair ? ' Necesitamos una trona.' : '')

  const todayRice = today === null ? null : WEEK[today]

  return (
    <div className="sal">
      <ConceptBar name="Sal de Roca" slug="sal-de-roca" />

      <header className="sal-top">
        <a className="sal-top__name" href="#inicio">
          Sal de Roca
        </a>
        <nav aria-label="Secciones de Sal de Roca">
          <ul>
            <li>
              <a href="#carta">Carta</a>
            </li>
            <li>
              <a href="#semana">Arroz del día</a>
            </li>
            <li>
              <a href="#donde">Dónde</a>
            </li>
          </ul>
        </nav>
        <a className="sal-top__book" href="#reservar">
          Reservar
        </a>
      </header>

      <section id="inicio" className="sal-hero" aria-labelledby="sal-title">
        <div className="sal-hero__text">
          <h1 id="sal-title" className="sal-hero__title">
            Sal de Roca
          </h1>
          <p className="sal-hero__lead">Arroces a la leña junto al puerto. Seco, meloso o caldoso, y siempre al punto.</p>
          <p className="sal-hero__hours">De martes a domingo, comidas de 13:30 a 16:00. Viernes y sábado, también cenas.</p>
          <div className="sal-hero__actions">
            <a className="sal-btn sal-btn--iron" href="#reservar">
              Reservar mesa
            </a>
            <a className="sal-btn sal-btn--line" href="#carta">
              Ver la carta
            </a>
          </div>
        </div>
        <div className="sal-hero__pan">
          <Paellera />
        </div>
      </section>

      <section id="carta" className="sal-carta" aria-labelledby="sal-carta-title">
        <div className="sal-wrap">
          <div className="sal-carta__head">
            <h2 id="sal-carta-title" className="sal-h2">
              La carta
            </h2>
            <div className="sal-filters" role="group" aria-label="Filtrar la carta">
              {FILTERS.map((f) => (
                <button key={f.id} type="button" aria-pressed={filters.includes(f.id)} onClick={() => toggle(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
            <p className="sal-carta__count" aria-live="polite">
              {filters.length ? `${count} platos con este filtro.` : `${count} platos. Pulsa un filtro para ver qué puedes tomar.`}
            </p>
          </div>

          <div className="sal-carta__grid">
            {shown.map((s) => (
              <div key={s.id} className="sal-carta__section">
                <h3 className="sal-h3">{s.title}</h3>
                {s.note && <p className="sal-carta__note">{s.note}</p>}
                {s.dishes.length ? (
                  <ul>
                    {s.dishes.map((d) => (
                      <li key={d.name} className="sal-dish">
                        <p className="sal-dish__line">
                          <span className="sal-dish__name">{d.name}</span>
                          <span className="sal-dish__dots" aria-hidden="true" />
                          <span className="sal-dish__price">{euro.format(d.price)}</span>
                        </p>
                        <p className="sal-dish__desc">{d.desc}</p>
                        <p className="sal-dish__tags">
                          {d.vegan ? 'Vegano. ' : ''}
                          {d.tags.length
                            ? `Contiene ${d.tags.map((t) => ALLERGEN_LABEL[t]).join(', ')}.`
                            : 'Sin alérgenos principales.'}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="sal-carta__empty">Nada de esta sección con ese filtro.</p>
                )}
              </div>
            ))}
          </div>
          <p className="sal-carta__legal">
            En una web real, la información de alérgenos la valida el propio restaurante y se revisa con cada cambio de
            carta.
          </p>
        </div>
      </section>

      <section id="semana" className="sal-semana" aria-labelledby="sal-semana-title">
        <div className="sal-wrap sal-semana__grid">
          <div>
            <h2 id="sal-semana-title" className="sal-h2">
              Cada día, un arroz
            </h2>
            <p className="sal-semana__lead">
              {todayRice
                ? todayRice.rice
                  ? `Hoy, ${todayRice.day.toLowerCase()}: ${todayRice.rice.toLowerCase()}.`
                  : 'Hoy es lunes y descansamos. Mañana volvemos con el arroz con costra.'
                : 'Además de la carta, cada día cocinamos un arroz fuera de carta.'}
            </p>
          </div>
          <ol className="sal-week">
            {WEEK_ORDER.map((i) => (
              <li key={i} className={today === i ? 'is-today' : undefined} aria-current={today === i ? 'date' : undefined}>
                <span className="sal-week__day">{WEEK[i].day}</span>
                <span className="sal-week__rice">{WEEK[i].rice || 'Cerrado'}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sal-fuego" aria-labelledby="sal-fuego-title">
        <div className="sal-wrap">
          <h2 id="sal-fuego-title" className="sal-h2">
            Cómo hacemos el arroz
          </h2>
          <ol className="sal-steps">
            <li>
              <span className="sal-steps__time">15 min</span>
              <h3 className="sal-h3">Sofrito</h3>
              <p>Ñora, tomate rallado y ajo, a fuego lento, hasta que el aceite se pone rojo.</p>
            </li>
            <li>
              <span className="sal-steps__time">Por la mañana</span>
              <h3 className="sal-h3">Caldo</h3>
              <p>Pescado de roca de la lonja, cocido despacio y colado dos veces.</p>
            </li>
            <li>
              <span className="sal-steps__time">18 min</span>
              <h3 className="sal-h3">Fuego de leña</h3>
              <p>Ocho minutos fuertes y diez suaves. No se remueve: así sale el socarrat.</p>
            </li>
            <li>
              <span className="sal-steps__time">3 min</span>
              <h3 className="sal-h3">Reposo</h3>
              <p>Lo tapamos con un paño y va a la mesa en la paellera, para que lo rasques tú.</p>
            </li>
          </ol>
        </div>
      </section>

      <section id="reservar" className="sal-book" aria-labelledby="sal-book-title">
        <div className="sal-wrap sal-book__grid">
          <div className="sal-book__intro">
            <h2 id="sal-book-title" className="sal-h2">
              Reserva tu mesa
            </h2>
            <p>
              Elige día, hora y cuántos sois. Si quieres, deja el arroz encargado: así lo empezamos cuando llegues y no
              esperas.
            </p>
            <p className="sal-book__small">Grupos de más de doce personas, mejor por teléfono.</p>
          </div>

          <div className="sal-ticket">
            <fieldset>
              <legend>Día</legend>
              <div className="sal-chips">
                {BOOK_DAYS.map((d) => (
                  <button key={d} type="button" aria-pressed={day === d} onClick={() => pickDay(d)}>
                    {d}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Hora</legend>
              <div className="sal-chips">
                {times.map((t) => (
                  <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)}>
                    {t}
                  </button>
                ))}
              </div>
              {!hasDinner(day) && <p className="sal-ticket__hint">Los {day === 'Domingo' ? 'domingos' : `${day.toLowerCase()}s`} solo abrimos a mediodía.</p>}
            </fieldset>
            <fieldset>
              <legend>Personas</legend>
              <div className="sal-stepper">
                <button type="button" aria-label="Una persona menos" onClick={() => setPeople((n) => Math.max(1, n - 1))}>
                  −
                </button>
                <output aria-live="polite">{people}</output>
                <button type="button" aria-label="Una persona más" onClick={() => setPeople((n) => Math.min(12, n + 1))}>
                  +
                </button>
              </div>
            </fieldset>
            <fieldset>
              <legend>Dónde prefieres</legend>
              <div className="sal-chips">
                <button type="button" aria-pressed={zone === 'terraza'} onClick={() => setZone('terraza')}>
                  Terraza
                </button>
                <button type="button" aria-pressed={zone === 'dentro'} onClick={() => setZone('dentro')}>
                  Dentro
                </button>
              </div>
            </fieldset>
            <div className="sal-ticket__row">
              <label htmlFor="sal-rice">Dejar el arroz encargado</label>
              <select id="sal-rice" value={rice} disabled={!riceOk} onChange={(e) => setRice(e.target.value)}>
                <option value="">Lo elegimos en la mesa</option>
                {RICES.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name} ({euro.format(r.price)} por persona)
                  </option>
                ))}
              </select>
              {!riceOk && <p className="sal-ticket__hint">Los arroces son para dos personas como mínimo.</p>}
            </div>
            <label className="sal-check">
              <input type="checkbox" checked={highchair} onChange={(e) => setHighchair(e.target.checked)} />
              Necesitamos una trona
            </label>
            <div className="sal-ticket__summary">
              <p>
                {people} {people === 1 ? 'persona' : 'personas'}, {day.toLowerCase()} a las {time}
                {rice && riceOk ? `, con ${rice.toLowerCase()}` : ''}.
              </p>
              <button type="button" className="sal-btn sal-btn--iron" onClick={() => setSheet(true)}>
                Reservar por WhatsApp
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="donde" className="sal-donde" aria-labelledby="sal-donde-title">
        <div className="sal-wrap sal-donde__grid">
          <div>
            <h2 id="sal-donde-title" className="sal-h2">
              Dónde estamos
            </h2>
            <p>Junto al puerto, a cinco minutos andando de la Explanada. La dirección es de ejemplo: el restaurante no existe.</p>
            <dl className="sal-hours">
              <div>
                <dt>Martes a jueves y domingo</dt>
                <dd>13:30 a 16:00</dd>
              </div>
              <div>
                <dt>Viernes y sábado</dt>
                <dd>13:30 a 16:00 y 20:30 a 23:30</dd>
              </div>
              <div>
                <dt>Lunes</dt>
                <dd>Cerrado</dd>
              </div>
            </dl>
          </div>
          <svg className="sal-map" viewBox="0 0 480 320" role="img" aria-label="Plano de ejemplo: el restaurante, junto al puerto">
            <rect width="480" height="320" fill="#12475a" />
            <path d="M0 150 C80 140 120 175 190 168 S320 120 360 150 S440 190 480 180 V320 H0Z" fill="#f4f6f2" />
            <path d="M210 170 h70 v-46 h18 v62 h-88z" fill="#d7ddd6" />
            <path d="M300 150 l60 -40 m-60 56 l70 -18" stroke="#d7ddd6" strokeWidth="8" strokeLinecap="round" />
            <path d="M40 230 C140 222 260 238 440 226" stroke="#e4a51e" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" fill="none" />
            <circle cx="236" cy="200" r="13" fill="#9c2f1d" />
            <circle cx="236" cy="200" r="5" fill="#ffffff" />
            <text x="256" y="206" fill="#1d2023" fontSize="16" fontFamily="Georgia, serif">
              Sal de Roca
            </text>
            <text x="30" y="80" fill="#ffffff" fontSize="14" fontFamily="Georgia, serif" opacity="0.8">
              Mediterráneo
            </text>
            <text x="40" y="262" fill="#1d2023" fontSize="13" fontFamily="Georgia, serif" opacity="0.7">
              Paseo junto al mar
            </text>
          </svg>
        </div>
      </section>

      <ConceptFooter slug="sal-de-roca">
        <h2>Así sería la web de un restaurante con nosotros.</h2>
        <p>
          La carta se lee en el móvil sin PDF, los alérgenos se filtran en un toque y la reserva llega como un WhatsApp
          ya escrito, con el arroz encargado. Todo se puede cambiar sin llamarnos.
        </p>
      </ConceptFooter>

      {sheet && <PageSheet title="Así le llega al restaurante" message={message} onClose={() => setSheet(false)} />}
    </div>
  )
}
