import { useEffect, useState } from 'react'
import { ConceptBar, ConceptFooter, euro } from './ConceptFrame'

// Concepto: barbería inventada. Barberos, precios y horarios son de ejemplo.

const SERVICES = [
  { id: 'corte', name: 'Corte', minutes: 30, price: 15, text: 'Lavado, corte a máquina o tijera y peinado.' },
  { id: 'corte-barba', name: 'Corte y barba', minutes: 45, price: 22, text: 'El corte de siempre y la barba perfilada con navaja.' },
  { id: 'barba', name: 'Arreglo de barba', minutes: 20, price: 10, text: 'Forma, contorno y toalla caliente.' },
  { id: 'navaja', name: 'Afeitado a navaja', minutes: 30, price: 16, text: 'Toalla caliente, espuma y dos pasadas.' },
  { id: 'rapado', name: 'Rapado a máquina', minutes: 15, price: 9, text: 'Un solo número o degradado sencillo.' },
  { id: 'infantil', name: 'Corte infantil', minutes: 25, price: 12, text: 'Hasta 12 años, con paciencia incluida.' },
] as const
type ServiceId = (typeof SERVICES)[number]['id']

const BARBERS = [
  { id: 'toni', name: 'Toni', craft: 'Clásicos y tijera', initial: 'T' },
  { id: 'edu', name: 'Edu', craft: 'Degradados', initial: 'E' },
  { id: 'iris', name: 'Iris', craft: 'Barba y navaja', initial: 'I' },
] as const
type BarberId = (typeof BARBERS)[number]['id'] | 'cualquiera'

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const SLOTS_WEEK = ['10:00', '10:45', '11:30', '12:15', '13:00', '16:30', '17:15', '18:00', '18:45', '19:15']
const SLOTS_SAT = ['09:00', '09:45', '10:30', '11:15', '12:00', '12:45', '13:15']
// Ocupación fija para la demostración, por barbero y día: el servidor y el navegador pintan lo mismo.
function isBusy(barber: BarberId, day: string, slot: string) {
  const b = barber === 'cualquiera' ? 0 : BARBERS.findIndex((x) => x.id === barber) + 1
  const d = DAYS.indexOf(day)
  const s = (day === 'Sábado' ? SLOTS_SAT : SLOTS_WEEK).indexOf(slot)
  const v = (b * 7 + d * 5 + s * 3) % 10
  return barber === 'cualquiera' ? v === 0 : v < 4
}

/** Primer hueco libre a partir de ahora (lunes = 0). Solo se calcula en el navegador. */
function nextFree(now: Date) {
  const minutes = now.getHours() * 60 + now.getMinutes()
  const today = (now.getDay() + 6) % 7 // lunes = 0, domingo = 6
  for (let add = 0; add < 8; add++) {
    const idx = (today + add) % 7
    if (idx === 6) continue // domingo cerrado
    const day = DAYS[idx]
    for (const slot of day === 'Sábado' ? SLOTS_SAT : SLOTS_WEEK) {
      const [h, m] = slot.split(':').map(Number)
      if (add === 0 && h * 60 + m <= minutes + 15) continue
      const free = BARBERS.find((b) => !isBusy(b.id, day, slot))
      if (free) return { day, slot, barber: free, when: add === 0 ? 'hoy' : add === 1 ? 'mañana' : `el ${day.toLowerCase()}` }
    }
  }
  return null
}

// Ficha de cada estilo: largo por zona, en milímetros (0 = no aplica).
const STYLES = [
  {
    id: 'degradado',
    name: 'Degradado',
    zones: [
      { zone: 'Nuca', mm: 0.5, label: 'Máquina del 0' },
      { zone: 'Laterales', mm: 6, label: 'Del 1 al 2' },
      { zone: 'Arriba', mm: 40, label: 'Tijera, 4 cm' },
      { zone: 'Barba', mm: 0, label: 'Sin barba' },
    ],
    note: 'Edu sube la máquina poco a poco para que no se note el salto.',
    service: 'corte',
    barber: 'edu',
  },
  {
    id: 'clasico',
    name: 'Clásico a tijera',
    zones: [
      { zone: 'Nuca', mm: 15, label: 'Tijera, 1,5 cm' },
      { zone: 'Laterales', mm: 20, label: 'Tijera, 2 cm' },
      { zone: 'Arriba', mm: 50, label: 'Raya al lado, 5 cm' },
      { zone: 'Barba', mm: 0, label: 'Sin barba' },
    ],
    note: 'Toni trabaja todo a tijera y deja el peinado marcado.',
    service: 'corte',
    barber: 'toni',
  },
  {
    id: 'rapado',
    name: 'Rapado',
    zones: [
      { zone: 'Nuca', mm: 6, label: 'Del 2' },
      { zone: 'Laterales', mm: 6, label: 'Del 2' },
      { zone: 'Arriba', mm: 6, label: 'Del 2' },
      { zone: 'Barba', mm: 0, label: 'Sin barba' },
    ],
    note: 'Un solo número por toda la cabeza, en quince minutos.',
    service: 'rapado',
    barber: 'cualquiera',
  },
  {
    id: 'barba',
    name: 'Con barba',
    zones: [
      { zone: 'Nuca', mm: 3, label: 'Del 1' },
      { zone: 'Laterales', mm: 3, label: 'Del 1' },
      { zone: 'Arriba', mm: 30, label: 'Tijera, 3 cm' },
      { zone: 'Barba', mm: 10, label: '1 cm, perfilada a navaja' },
    ],
    note: 'Iris iguala la barba con el lateral para que se vea todo de una pieza.',
    service: 'corte-barba',
    barber: 'iris',
  },
] as const
type StyleId = (typeof STYLES)[number]['id']
const barWidth = (mm: number) => (mm <= 0 ? 0 : Math.max(4, Math.sqrt(mm / 50) * 100))

export function BarberiaNuevePage() {
  const [service, setService] = useState<ServiceId>('corte-barba')
  const [barber, setBarber] = useState<BarberId>('edu')
  const [day, setDay] = useState('Jueves')
  const [slot, setSlot] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [reminder, setReminder] = useState(true)
  const [booked, setBooked] = useState(false)
  const [style, setStyle] = useState<StyleId>('degradado')
  const [stamps, setStamps] = useState(3)
  const [free, setFree] = useState<ReturnType<typeof nextFree>>(null)

  // La hora solo se conoce en el navegador: el HTML del servidor enseña un texto neutro.
  useEffect(() => setFree(nextFree(new Date())), [])

  const takeFree = () => {
    if (!free) return
    setDay(free.day)
    setBarber(free.barber.id)
    setSlot(free.slot)
    setBooked(false)
    document.getElementById('cita')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const chosen = SERVICES.find((s) => s.id === service)!
  const slots = day === 'Sábado' ? SLOTS_SAT : SLOTS_WEEK
  const barberName = barber === 'cualquiera' ? 'el primer barbero libre' : BARBERS.find((b) => b.id === barber)!.name
  const styleInfo = STYLES.find((s) => s.id === style)!
  const styleService = SERVICES.find((s) => s.id === styleInfo.service)!
  const styleBarber = styleInfo.barber === 'cualquiera' ? 'cualquiera del equipo' : BARBERS.find((b) => b.id === styleInfo.barber)!.name

  const applyStyle = () => {
    setService(styleInfo.service)
    setBarber(styleInfo.barber)
    setSlot(null)
    document.getElementById('cita')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="nueve">
      <ConceptBar name="Barbería Nueve" slug="barberia-nueve" />

      <header className="nueve-top">
        <a className="nueve-top__brand" href="#inicio">
          Barbería <span>Nueve</span>
        </a>
        <nav aria-label="Secciones de Barbería Nueve">
          <ul>
            <li>
              <a href="#servicios">Servicios</a>
            </li>
            <li>
              <a href="#equipo">Equipo</a>
            </li>
            <li>
              <a href="#horario">Horario</a>
            </li>
          </ul>
        </nav>
        <a className="nueve-top__cta" href="#cita">
          Pedir cita
        </a>
      </header>

      <section id="inicio" className="nueve-hero" aria-labelledby="nueve-title">
        <div className="nueve-hero__text">
          <p className="nueve-hero__since">Barbería de barrio en el centro de Alicante</p>
          <h1 id="nueve-title">Barbería Nueve</h1>
          <p className="nueve-hero__lead">Corte, barba y navaja. Reserva en un minuto y llega a tu hora, sin esperas.</p>
          <div className="nueve-hero__actions">
            <a className="nueve-btn nueve-btn--brass" href="#cita">
              Pedir cita
            </a>
            <a className="nueve-btn nueve-btn--line" href="#servicios">
              Ver precios
            </a>
          </div>
          <p className="nueve-hero__hours">Lunes a viernes, de 10:00 a 20:00. Sábados, de 9:00 a 14:00.</p>
        </div>

        <div className="nueve-hero__scene">
          <div className="nueve-lamp" aria-hidden="true" />
          <div className="nueve-mirror" aria-hidden="true">
            <div className="nueve-mirror__glass">
              <span className="nueve-mirror__nine">9</span>
              <span className="nueve-mirror__sweep" />
            </div>
          </div>
          <span className="nueve-pole nueve-pole--wall" aria-hidden="true">
            <span className="nueve-pole__cap" />
            <span className="nueve-pole__glass">
              <span className="nueve-pole__stripes" />
            </span>
            <span className="nueve-pole__cap" />
          </span>
          <svg className="nueve-counter" viewBox="0 0 420 70" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="nueve-tool" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f3e1ad" />
                <stop offset="0.5" stopColor="#c9a35f" />
                <stop offset="1" stopColor="#8c6a33" />
              </linearGradient>
            </defs>
            <rect x="0" y="40" width="420" height="14" rx="3" fill="#ebe7e0" />
            <rect x="0" y="54" width="420" height="10" fill="#b9ab9c" />
            {/* Tijeras */}
            <g transform="translate(70 22) rotate(-8)" fill="none" stroke="url(#nueve-tool)" strokeWidth="3.5">
              <circle cx="0" cy="10" r="7" />
              <circle cx="0" cy="-6" r="7" />
              <path d="M6 7 L62 -6 M6 -3 L62 4" strokeLinecap="round" />
            </g>
            {/* Peine */}
            <g transform="translate(170 26)">
              <rect x="0" y="0" width="80" height="6" rx="2" fill="#1e1611" />
              {Array.from({ length: 16 }, (_, i) => (
                <rect key={i} x={3 + i * 4.7} y="6" width="2" height="8" fill="#1e1611" />
              ))}
            </g>
            {/* Navaja */}
            <g transform="translate(290 30) rotate(-4)">
              <rect x="0" y="0" width="58" height="7" rx="3" fill="url(#nueve-tool)" />
              <path d="M58 1 L96 0 L100 6 L58 7Z" fill="#dfe3e8" />
            </g>
          </svg>
          <div className="nueve-next" aria-live="polite">
            <p className="nueve-next__label">
              <span className="nueve-next__dot" aria-hidden="true" />
              Próximo hueco libre
            </p>
            {free ? (
              <>
                <p className="nueve-next__when">
                  {free.when.charAt(0).toUpperCase() + free.when.slice(1)}, a las {free.slot}
                </p>
                <p className="nueve-next__who">Con {free.barber.name}, {free.barber.craft.toLowerCase()}</p>
                <button type="button" className="nueve-next__btn" onClick={takeFree}>
                  Reservar ese hueco
                </button>
              </>
            ) : (
              <p className="nueve-next__when">Mirando la agenda…</p>
            )}
          </div>
        </div>
        <div className="nueve-hero__floor" aria-hidden="true" />
      </section>

      <section id="servicios" className="nueve-services" aria-labelledby="nueve-services-title">
        <div className="nueve-wrap">
          <div className="nueve-services__head">
            <h2 id="nueve-services-title" className="nueve-h2">
              Servicios y precios
            </h2>
            <p>Precios cerrados. Lo que ves es lo que pagas, también los sábados.</p>
          </div>
          <ul className="nueve-menu">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <p className="nueve-menu__line">
                  <span className="nueve-menu__name">{s.name}</span>
                  <span className="nueve-menu__dots" aria-hidden="true" />
                  <span className="nueve-menu__price">{euro.format(s.price)}</span>
                </p>
                <p className="nueve-menu__text">
                  {s.text} <span className="nueve-menu__time">{s.minutes} min</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="nueve-style" aria-labelledby="nueve-style-title">
        <div className="nueve-wrap nueve-style__grid">
          <div>
            <h2 id="nueve-style-title" className="nueve-h2">
              ¿No sabes qué pedir?
            </h2>
            <p className="nueve-style__lead">Elige el estilo que buscas y te enseñamos su ficha: qué largo va en cada zona, con quién y cuánto tarda.</p>
            <div className="nueve-chips" role="group" aria-label="Estilos">
              {STYLES.map((s) => (
                <button key={s.id} type="button" aria-pressed={style === s.id} onClick={() => setStyle(s.id)}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          <article className="nueve-spec" aria-live="polite" aria-label={`Ficha del estilo ${styleInfo.name}`}>
            <header className="nueve-spec__head">
              <p className="nueve-spec__kicker">Ficha de estilo</p>
              <h3>{styleInfo.name}</h3>
            </header>
            <ul className="nueve-spec__zones">
              {styleInfo.zones.map((z) => (
                <li key={z.zone}>
                  <span className="nueve-spec__zone">{z.zone}</span>
                  <span className="nueve-spec__bar" aria-hidden="true">
                    <span style={{ width: `${barWidth(z.mm)}%` }} />
                  </span>
                  <span className="nueve-spec__value">{z.label}</span>
                </li>
              ))}
            </ul>
            <p className="nueve-spec__note">{styleInfo.note}</p>
            <p className="nueve-spec__meta">
              {styleService.name}, {styleService.minutes} minutos, {euro.format(styleService.price)}. Con {styleBarber}.
            </p>
            <button type="button" className="nueve-btn nueve-btn--brass" onClick={applyStyle}>
              Reservar este estilo
            </button>
          </article>
        </div>
      </section>

      <section id="cita" className="nueve-book" aria-labelledby="nueve-book-title">
        <div className="nueve-wrap">
          <h2 id="nueve-book-title" className="nueve-h2">
            Pide tu cita
          </h2>
          {booked && slot ? (
            <div className="nueve-done" role="status">
              <p className="nueve-done__big">Cita reservada</p>
              <p>
                {name ? `${name}, te esperamos` : 'Te esperamos'} el {day.toLowerCase()} a las {slot} para{' '}
                {chosen.name.toLowerCase()} con {barberName}. {chosen.minutes} minutos, {euro.format(chosen.price)}.
              </p>
              {reminder && <p>Te llegará un recordatorio por WhatsApp el día antes.</p>}
              <p className="nueve-done__note">Esto es una demostración: no se ha reservado nada.</p>
              <button
                type="button"
                className="nueve-btn nueve-btn--brass"
                onClick={() => {
                  setBooked(false)
                  setSlot(null)
                }}
              >
                Hacer otra reserva
              </button>
            </div>
          ) : (
            <div className="nueve-book__grid">
              <fieldset className="nueve-step">
                <legend>
                  <span>1</span> Servicio
                </legend>
                <div className="nueve-options">
                  {SERVICES.map((s) => (
                    <button key={s.id} type="button" aria-pressed={service === s.id} onClick={() => setService(s.id)}>
                      <span>{s.name}</span>
                      <span className="nueve-options__meta">
                        {s.minutes} min, {euro.format(s.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="nueve-step">
                <legend>
                  <span>2</span> Barbero
                </legend>
                <div className="nueve-options">
                  {BARBERS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={barber === b.id}
                      onClick={() => {
                        setBarber(b.id)
                        setSlot(null)
                      }}
                    >
                      <span>{b.name}</span>
                      <span className="nueve-options__meta">{b.craft}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-pressed={barber === 'cualquiera'}
                    onClick={() => {
                      setBarber('cualquiera')
                      setSlot(null)
                    }}
                  >
                    <span>Me da igual</span>
                    <span className="nueve-options__meta">El primero libre</span>
                  </button>
                </div>
              </fieldset>

              <fieldset className="nueve-step nueve-step--wide">
                <legend>
                  <span>3</span> Día y hora
                </legend>
                <div className="nueve-days">
                  {DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={day === d}
                      onClick={() => {
                        setDay(d)
                        setSlot(null)
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <div className="nueve-slots">
                  {slots.map((t) => {
                    const busy = isBusy(barber, day, t)
                    return (
                      <button
                        key={t}
                        type="button"
                        disabled={busy}
                        aria-pressed={slot === t}
                        aria-label={busy ? `${t}, ocupado` : t}
                        onClick={() => setSlot(t)}
                      >
                        {t}
                      </button>
                    )
                  })}
                </div>
                <p className="nueve-step__hint">Las horas tachadas ya están cogidas.</p>
              </fieldset>

              <div className="nueve-summary">
                <p className="nueve-summary__kicker">Tu cita</p>
                <p className="nueve-summary__text" aria-live="polite">
                  {slot
                    ? `${chosen.name} con ${barberName}, el ${day.toLowerCase()} a las ${slot}.`
                    : 'Elige una hora libre para terminar.'}
                </p>
                {slot && <p className="nueve-summary__price">{euro.format(chosen.price)}</p>}
                <label htmlFor="nueve-name">Tu nombre</label>
                <input
                  id="nueve-name"
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Para saludarte al llegar"
                />
                <label className="nueve-check">
                  <input type="checkbox" checked={reminder} onChange={(e) => setReminder(e.target.checked)} />
                  Recordatorio por WhatsApp el día antes
                </label>
                <button type="button" className="nueve-btn nueve-btn--brass" disabled={!slot} onClick={() => setBooked(true)}>
                  Confirmar cita
                </button>
                <p className="nueve-summary__hint">Puedes cambiarla o anularla gratis hasta dos horas antes.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="equipo" className="nueve-team" aria-labelledby="nueve-team-title">
        <div className="nueve-wrap">
          <h2 id="nueve-team-title" className="nueve-h2">
            El equipo
          </h2>
          <ul className="nueve-team__list">
            {BARBERS.map((b) => (
              <li key={b.id}>
                <span className="nueve-coin" aria-hidden="true">
                  {b.initial}
                </span>
                <h3>{b.name}</h3>
                <p>{b.craft}</p>
              </li>
            ))}
          </ul>
          <p className="nueve-team__note">Barberos inventados para el concepto. En una web real, aquí van sus fotos y su trabajo.</p>
        </div>
      </section>

      <section className="nueve-card" aria-labelledby="nueve-card-title">
        <div className="nueve-wrap nueve-card__grid">
          <div>
            <h2 id="nueve-card-title" className="nueve-h2">
              Nueve cortes y el décimo, gratis
            </h2>
            <p>Cada corte suma un sello. Con nueve, el siguiente te lo regalamos. Sin tarjetas de cartón que se pierden.</p>
            <button type="button" className="nueve-btn nueve-btn--dark" onClick={() => setStamps((n) => (n >= 9 ? 0 : n + 1))}>
              {stamps >= 9 ? 'Empezar otra tarjeta' : 'Sumar un corte'}
            </button>
          </div>
          <div className="nueve-loyalty" role="img" aria-label={`Tarjeta de cliente: ${stamps} de 9 sellos`}>
            <div className="nueve-loyalty__head">
              <span>Barbería Nueve</span>
              <span>Tarjeta de cliente</span>
            </div>
            <div className="nueve-loyalty__stamps">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className={i < stamps ? 'is-on' : undefined}>
                  {i < stamps ? '9' : i + 1}
                </span>
              ))}
            </div>
            <p className="nueve-loyalty__status" aria-live="polite">
              {stamps >= 9 ? 'El próximo corte es gratis.' : `Te faltan ${9 - stamps} para el corte gratis.`}
            </p>
          </div>
        </div>
      </section>

      <section id="horario" className="nueve-info" aria-labelledby="nueve-info-title">
        <div className="nueve-wrap nueve-info__grid">
          <div>
            <h2 id="nueve-info-title" className="nueve-h2">
              Horario
            </h2>
            <dl className="nueve-hours">
              <div>
                <dt>Lunes a viernes</dt>
                <dd>10:00 a 14:00 y 16:30 a 20:00</dd>
              </div>
              <div>
                <dt>Sábado</dt>
                <dd>9:00 a 14:00</dd>
              </div>
              <div>
                <dt>Domingo</dt>
                <dd>Cerrado</dd>
              </div>
            </dl>
          </div>
          <div>
            <h2 className="nueve-h2">Antes de venir</h2>
            <ul className="nueve-tips">
              <li>Llega cinco minutos antes: así empezamos a tu hora.</li>
              <li>Si te retrasas más de diez minutos, puede que tengamos que acortar el servicio.</li>
              <li>Trae una foto si buscas algo concreto. Ayuda más que mil palabras.</li>
            </ul>
            <p className="nueve-info__where">En el centro de Alicante. La dirección es de ejemplo: la barbería no existe.</p>
          </div>
        </div>
      </section>

      <ConceptFooter slug="barberia-nueve">
        <h2>Así sería la web de una barbería con nosotros.</h2>
        <p>
          Servicios con precio y duración, fichas de estilo para que nadie se equivoque al pedir, cita en tres pasos y
          una tarjeta de fidelidad que no se pierde. Se puede conectar con la agenda que ya uséis.
        </p>
      </ConceptFooter>
    </div>
  )
}
