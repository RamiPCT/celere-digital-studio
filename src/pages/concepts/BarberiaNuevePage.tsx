import { useState } from 'react'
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
const MAX_MIN = 45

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

const STYLES = [
  { id: 'degradado', name: 'Degradado', advice: 'Pide un corte con Edu: sube la máquina poco a poco y deja arriba el largo que quieras.', service: 'corte', barber: 'edu' },
  { id: 'clasico', name: 'Clásico a tijera', advice: 'Toni trabaja con tijera y raya al lado. Pide un corte de 30 minutos.', service: 'corte', barber: 'toni' },
  { id: 'rapado', name: 'Rapado', advice: 'Un rapado a máquina en 15 minutos, con cualquiera del equipo.', service: 'rapado', barber: 'cualquiera' },
  { id: 'barba', name: 'Con barba', advice: 'Iris perfila la barba con navaja. Pide corte y barba, 45 minutos.', service: 'corte-barba', barber: 'iris' },
] as const
type StyleId = (typeof STYLES)[number]['id']

function Head({ style }: { style: StyleId }) {
  return (
    <svg className="nueve-head" viewBox="0 0 200 220" aria-hidden="true" focusable="false">
      <ellipse cx="100" cy="122" rx="56" ry="68" fill="#e9d3bd" />
      <rect x="78" y="176" width="44" height="40" fill="#e9d3bd" />
      <ellipse cx="44" cy="126" rx="10" ry="16" fill="#dcbfa4" />
      <ellipse cx="156" cy="126" rx="10" ry="16" fill="#dcbfa4" />
      {style === 'degradado' && (
        <>
          <path d="M44 112 C44 50 156 50 156 112 L150 100 C140 78 60 78 50 100Z" fill="#1f1a17" />
          <path d="M48 104 L52 132 L56 104Z M148 104 L152 132 L144 104Z" fill="#1f1a17" opacity="0.35" />
          <path d="M52 66 C80 30 140 34 152 72 C130 56 82 52 52 66Z" fill="#1f1a17" />
        </>
      )}
      {style === 'clasico' && (
        <>
          <path d="M42 120 C36 46 164 40 158 120 C150 92 130 70 92 72 C70 74 52 90 42 120Z" fill="#3a2a20" />
          <path d="M86 72 L92 58" stroke="#e9d3bd" strokeWidth="3" />
        </>
      )}
      {style === 'rapado' && <path d="M46 112 C46 52 154 52 154 112 C140 84 60 84 46 112Z" fill="#1f1a17" opacity="0.4" />}
      {style === 'barba' && (
        <>
          <path d="M44 112 C44 50 156 50 156 112 C140 80 60 80 44 112Z" fill="#2b211b" />
          <path d="M46 130 C50 200 150 200 154 130 C146 168 128 176 100 176 C72 176 54 168 46 130Z" fill="#2b211b" />
          <path d="M80 150 C92 144 108 144 120 150" stroke="#2b211b" strokeWidth="7" strokeLinecap="round" fill="none" />
        </>
      )}
      <circle cx="80" cy="124" r="4" fill="#1f1a17" />
      <circle cx="120" cy="124" r="4" fill="#1f1a17" />
    </svg>
  )
}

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

  const chosen = SERVICES.find((s) => s.id === service)!
  const slots = day === 'Sábado' ? SLOTS_SAT : SLOTS_WEEK
  const barberName = barber === 'cualquiera' ? 'el primer barbero libre' : BARBERS.find((b) => b.id === barber)!.name
  const styleInfo = STYLES.find((s) => s.id === style)!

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
        <p className="nueve-hero__nine" aria-hidden="true">
          9
        </p>
        <div className="nueve-hero__text">
          <h1 id="nueve-title">Barbería Nueve</h1>
          <p className="nueve-hero__lead">Corte y barba en el centro. Reserva en un minuto y llega a tu hora, sin esperas.</p>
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
      </section>

      <section id="servicios" className="nueve-services" aria-labelledby="nueve-services-title">
        <div className="nueve-wrap">
          <h2 id="nueve-services-title" className="nueve-h2">
            Servicios y precios
          </h2>
          <ul className="nueve-menu">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <div className="nueve-menu__head">
                  <h3>{s.name}</h3>
                  <p className="nueve-menu__price">{euro.format(s.price)}</p>
                </div>
                <p className="nueve-menu__text">{s.text}</p>
                <p className="nueve-menu__time">
                  <span className="nueve-menu__bar" style={{ width: `${(s.minutes / MAX_MIN) * 100}%` }} aria-hidden="true" />
                  <span>{s.minutes} minutos</span>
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
            <p className="nueve-style__lead">Elige el estilo que buscas y te decimos con quién y cuánto tiempo.</p>
            <div className="nueve-chips" role="group" aria-label="Estilos">
              {STYLES.map((s) => (
                <button key={s.id} type="button" aria-pressed={style === s.id} onClick={() => setStyle(s.id)}>
                  {s.name}
                </button>
              ))}
            </div>
            <p className="nueve-style__advice" aria-live="polite">
              {styleInfo.advice}
            </p>
            <button type="button" className="nueve-btn nueve-btn--green" onClick={applyStyle}>
              Reservar este estilo
            </button>
          </div>
          <div className="nueve-style__portrait">
            <Head style={style} />
          </div>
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
                className="nueve-btn nueve-btn--green"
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
                <p className="nueve-summary__text" aria-live="polite">
                  {slot
                    ? `${chosen.name} con ${barberName}, el ${day.toLowerCase()} a las ${slot}. ${euro.format(chosen.price)}.`
                    : 'Elige una hora libre para terminar.'}
                </p>
                <button type="button" className="nueve-btn nueve-btn--brass" disabled={!slot} onClick={() => setBooked(true)}>
                  Confirmar cita
                </button>
                <p className="nueve-step__hint">Puedes cambiarla o anularla gratis hasta dos horas antes.</p>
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
                <span className="nueve-team__initial" aria-hidden="true">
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
            <div className="nueve-card__actions">
              <button type="button" className="nueve-btn nueve-btn--green" onClick={() => setStamps((n) => (n >= 9 ? 0 : n + 1))}>
                {stamps >= 9 ? 'Empezar otra tarjeta' : 'Sumar un corte'}
              </button>
            </div>
          </div>
          <div className="nueve-stamps" role="img" aria-label={`${stamps} de 9 sellos`}>
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className={i < stamps ? 'is-on' : undefined}>
                {i + 1}
              </span>
            ))}
            <p className="nueve-stamps__status" aria-live="polite">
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
          Servicios con precio y duración, cita en tres pasos sin horas imposibles y una tarjeta de fidelidad que no se
          pierde. Se puede conectar con la agenda que ya uséis.
        </p>
      </ConceptFooter>
    </div>
  )
}
