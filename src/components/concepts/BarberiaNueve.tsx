import { useState } from 'react'
import { euros } from './DemoSheet'

const SERVICES = [
  { id: 'corte', name: 'Corte', minutes: 30, price: 15 },
  { id: 'corte-barba', name: 'Corte y barba', minutes: 45, price: 22 },
  { id: 'barba', name: 'Arreglo de barba', minutes: 20, price: 10 },
  { id: 'infantil', name: 'Corte infantil', minutes: 25, price: 12 },
]
const BARBERS = ['Toni', 'Edu', 'Me da igual']
const DAYS = ['Hoy', 'Mañana'] as const
const SLOTS = ['10:00', '10:45', '11:30', '12:15', '17:00', '17:45', '18:30', '19:15']
// Ocupación fija para la demostración (así el servidor y el navegador pintan lo mismo).
const BUSY: Record<(typeof DAYS)[number], string[]> = {
  Hoy: ['10:00', '11:30', '17:00', '18:30'],
  Mañana: ['12:15', '17:45'],
}

export function BarberiaNueve() {
  const [service, setService] = useState(SERVICES[1].id)
  const [barber, setBarber] = useState('Edu')
  const [day, setDay] = useState<(typeof DAYS)[number]>('Mañana')
  const [slot, setSlot] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const chosen = SERVICES.find((s) => s.id === service)!
  const busy = BUSY[day]

  if (done && slot) {
    return (
      <div className="cx cx-nueve cx-nueve--done">
        <p className="cx-nueve__brand">Barbería Nueve</p>
        <div className="cx-nueve__confirm" role="status">
          <p className="cx-nueve__big">Cita reservada</p>
          <p>
            {chosen.name} con {barber === 'Me da igual' ? 'el primer barbero libre' : barber}.
          </p>
          <p>
            {day} a las {slot}. {chosen.minutes} minutos, {euros.format(chosen.price)}.
          </p>
          <p className="cx-nueve__muted">Te llegará un recordatorio el día antes.</p>
        </div>
        <p className="cx-nueve__note">Demostración: no se ha reservado nada.</p>
        <button
          type="button"
          className="cx-nueve__cta"
          onClick={() => {
            setDone(false)
            setSlot(null)
          }}
        >
          Hacer otra reserva
        </button>
      </div>
    )
  }

  return (
    <div className="cx cx-nueve">
      <header className="cx-nueve__top">
        <p className="cx-nueve__brand">Barbería Nueve</p>
        <p className="cx-nueve__muted">Lunes a sábado, de 10:00 a 20:00</p>
      </header>

      <section aria-label="Paso 1: servicio">
        <h3 className="cx-nueve__step">1. Servicio</h3>
        <ul className="cx-nueve__list">
          {SERVICES.map((s) => (
            <li key={s.id}>
              <button type="button" aria-pressed={service === s.id} onClick={() => setService(s.id)}>
                <span>{s.name}</span>
                <span className="cx-nueve__meta">
                  <span>{s.minutes} min</span>
                  <span>{euros.format(s.price)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Paso 2: barbero">
        <h3 className="cx-nueve__step">2. Barbero</h3>
        <div className="cx-chips cx-chips--nueve">
          {BARBERS.map((b) => (
            <button key={b} type="button" aria-pressed={barber === b} onClick={() => setBarber(b)}>
              {b}
            </button>
          ))}
        </div>
      </section>

      <section aria-label="Paso 3: hora">
        <h3 className="cx-nueve__step">3. Hora</h3>
        <div className="cx-chips cx-chips--nueve">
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
        <div className="cx-nueve__slots">
          {SLOTS.map((t) => {
            const taken = busy.includes(t)
            return (
              <button
                key={t}
                type="button"
                disabled={taken}
                aria-pressed={slot === t}
                aria-label={taken ? `${t}, ocupado` : t}
                onClick={() => setSlot(t)}
              >
                {t}
              </button>
            )
          })}
        </div>
      </section>

      <div className="cx-nueve__summary">
        <p>{slot ? `${chosen.name}, ${day.toLowerCase()} a las ${slot}` : 'Elige una hora libre'}</p>
        <button type="button" className="cx-nueve__cta" disabled={!slot} onClick={() => setDone(true)}>
          Confirmar cita
        </button>
      </div>
    </div>
  )
}
