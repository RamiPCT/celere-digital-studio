import { useState } from 'react'
import { DemoSheet } from './DemoSheet'

type Section = 'arroces' | 'picar' | 'postres'

const MENU: Record<Section, { name: string; desc: string; price: string }[]> = {
  arroces: [
    { name: 'Arroz a banda', desc: 'Fumet de pescado de roca y alioli de la casa.', price: '16,50 €' },
    { name: 'Arroz negro', desc: 'Sepia de la lonja y su tinta.', price: '17,00 €' },
    { name: 'Arroz de verduras', desc: 'Alcachofa, judía verde y ñora. Vegano.', price: '15,00 €' },
  ],
  picar: [
    { name: 'Tellinas a la plancha', desc: 'Con limón y perejil.', price: '12,00 €' },
    { name: 'Ensalada de tomate', desc: 'Tomate de la huerta, cebolla tierna y salazones.', price: '9,50 €' },
    { name: 'Croquetas de pescado', desc: 'Seis unidades, hechas cada mañana.', price: '8,00 €' },
  ],
  postres: [
    { name: 'Turrón helado', desc: 'Con almendra marcona tostada.', price: '6,00 €' },
    { name: 'Flan de la abuela', desc: 'Huevo, leche y caramelo. Nada más.', price: '5,50 €' },
  ],
}

const SECTION_LABEL: Record<Section, string> = { arroces: 'Arroces', picar: 'Para picar', postres: 'Postres' }
const DAYS = ['Hoy', 'Mañana', 'Sábado', 'Domingo']
const DAY_PHRASE: Record<string, string> = { Hoy: 'hoy', Mañana: 'mañana', Sábado: 'el sábado', Domingo: 'el domingo' }
const TIMES = ['13:30', '14:00', '14:30', '15:00', '20:30', '21:00', '21:30', '22:00']

export function SalDeRoca() {
  const [section, setSection] = useState<Section>('arroces')
  const [day, setDay] = useState('Sábado')
  const [time, setTime] = useState('14:00')
  const [people, setPeople] = useState(4)
  const [sheet, setSheet] = useState(false)

  const message = `Hola, Sal de Roca. Quiero reservar mesa para ${people} ${people === 1 ? 'persona' : 'personas'} ${DAY_PHRASE[day]} a las ${time}.`

  return (
    <div className="cx cx-sal">
      <header className="cx-sal__top">
        <p className="cx-sal__name">Sal de Roca</p>
        <p className="cx-sal__tag">Arrocería en el puerto</p>
      </header>
      <section className="cx-sal__hero">
        <h3>Arroz al fuego de leña, todos los días.</h3>
        <p>Comidas de 13:30 a 16:00 y cenas de 20:30 a 23:30.</p>
      </section>

      <section aria-label="Carta" className="cx-sal__menu">
        <div className="cx-sal__tabs" role="group" aria-label="Secciones de la carta">
          {(Object.keys(MENU) as Section[]).map((s) => (
            <button key={s} type="button" aria-pressed={section === s} onClick={() => setSection(s)}>
              {SECTION_LABEL[s]}
            </button>
          ))}
        </div>
        <ul>
          {MENU[section].map((dish) => (
            <li key={dish.name}>
              <span className="cx-sal__dish">{dish.name}</span>
              <span className="cx-sal__price">{dish.price}</span>
              <span className="cx-sal__desc">{dish.desc}</span>
            </li>
          ))}
        </ul>
        {section === 'arroces' && <p className="cx-sal__small">Precio por persona. Mínimo dos raciones.</p>}
      </section>

      <section className="cx-sal__book" aria-label="Reservar mesa">
        <h3>Reserva tu mesa</h3>
        <p className="cx-sal__label">Día</p>
        <div className="cx-chips">
          {DAYS.map((d) => (
            <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)}>
              {d}
            </button>
          ))}
        </div>
        <p className="cx-sal__label">Hora</p>
        <div className="cx-chips">
          {TIMES.map((t) => (
            <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)}>
              {t}
            </button>
          ))}
        </div>
        <p className="cx-sal__label">Personas</p>
        <div className="cx-stepper">
          <button type="button" aria-label="Una persona menos" onClick={() => setPeople((n) => Math.max(1, n - 1))}>
            −
          </button>
          <output aria-live="polite">{people}</output>
          <button type="button" aria-label="Una persona más" onClick={() => setPeople((n) => Math.min(12, n + 1))}>
            +
          </button>
        </div>
        <button type="button" className="cx-sal__cta" onClick={() => setSheet(true)}>
          Reservar por WhatsApp
        </button>
      </section>

      {sheet && <DemoSheet title="Así le llega al restaurante" message={message} onClose={() => setSheet(false)} />}
    </div>
  )
}
