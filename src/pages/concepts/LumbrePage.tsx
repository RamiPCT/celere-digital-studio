import { useEffect, useState } from 'react'
import { ConceptBar, ConceptFooter, PageSheet, euro } from './ConceptFrame'
import { Piece, type Shape } from './lumbre-art'

// Concepto: taller de cerámica inventado. Piezas, precios y talleres son de ejemplo.

type Kind = 'tazas' | 'platos' | 'cuencos' | 'jarrones'

const GLAZES = [
  { id: 'cobalto', name: 'Cobalto', color: '#26438f' },
  { id: 'celadon', name: 'Celadón', color: '#8fb3a2' },
  { id: 'miel', name: 'Miel', color: '#c98e2b' },
  { id: 'ceniza', name: 'Ceniza', color: '#6b645e' },
  { id: 'nieve', name: 'Nieve', color: '#ecebe7' },
] as const
type GlazeId = (typeof GLAZES)[number]['id']
const glazeOf = (id: GlazeId) => GLAZES.find((g) => g.id === id)!

const PRODUCTS: { id: string; name: string; kind: Kind; shape: Shape; price: number; size: string; glazes: GlazeId[] }[] = [
  { id: 'brasa', name: 'Taza Brasa', kind: 'tazas', shape: 'cup', price: 18, size: '250 ml', glazes: ['cobalto', 'miel', 'nieve'] },
  { id: 'alba', name: 'Taza Alba', kind: 'tazas', shape: 'mug', price: 20, size: '350 ml', glazes: ['celadon', 'ceniza', 'nieve'] },
  { id: 'marea', name: 'Plato Marea', kind: 'platos', shape: 'plate', price: 24, size: '26 cm', glazes: ['celadon', 'cobalto', 'nieve'] },
  { id: 'roca', name: 'Plato llano Roca', kind: 'platos', shape: 'flat', price: 26, size: '28 cm', glazes: ['ceniza', 'miel'] },
  { id: 'arena', name: 'Cuenco Arena', kind: 'cuencos', shape: 'bowl', price: 22, size: '14 cm', glazes: ['miel', 'nieve', 'celadon'] },
  { id: 'duna', name: 'Cuenco grande Duna', kind: 'cuencos', shape: 'deep', price: 34, size: '22 cm', glazes: ['ceniza', 'cobalto'] },
  { id: 'ceniza', name: 'Jarrón Ceniza', kind: 'jarrones', shape: 'vase', price: 46, size: '28 cm', glazes: ['ceniza', 'nieve', 'cobalto'] },
  { id: 'brote', name: 'Jarrón Brote', kind: 'jarrones', shape: 'bud', price: 32, size: '16 cm', glazes: ['celadon', 'miel'] },
]
const KINDS: { id: Kind | 'todo'; label: string }[] = [
  { id: 'todo', label: 'Todo' },
  { id: 'tazas', label: 'Tazas' },
  { id: 'platos', label: 'Platos' },
  { id: 'cuencos', label: 'Cuencos' },
  { id: 'jarrones', label: 'Jarrones' },
]
const SHIPPING = 4.5

const WORKSHOPS = [
  { id: 'sab-m', when: 'Sábado por la mañana', hours: '10:00 a 13:00', left: 3 },
  { id: 'sab-t', when: 'Sábado por la tarde', hours: '17:00 a 20:00', left: 5 },
  { id: 'mie', when: 'Miércoles por la tarde', hours: '18:00 a 21:00', left: 1 },
]
const WORKSHOP_PRICE = 45

export function LumbrePage() {
  const [heroGlaze, setHeroGlaze] = useState<GlazeId>('cobalto')
  const [kiln, setKiln] = useState(1240)

  // Al cargar, el horno «sube» hasta 1.240 °C. Con movimiento reducido se queda quieto.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1800)
      setKiln(Math.round(20 + (1240 - 20) * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])
  const [kind, setKind] = useState<Kind | 'todo'>('todo')
  const [chosen, setChosen] = useState<Record<string, GlazeId>>(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.id, p.glazes[0]])),
  )
  const [cart, setCart] = useState<{ key: string; id: string; glaze: GlazeId; qty: number }[]>([])
  const [delivery, setDelivery] = useState<'tienda' | 'envio'>('tienda')
  const [workshop, setWorkshop] = useState(WORKSHOPS[0].id)
  const [seats, setSeats] = useState(1)
  const [sheet, setSheet] = useState<null | 'pedido' | 'taller'>(null)

  const list = PRODUCTS.filter((p) => kind === 'todo' || p.kind === kind)
  const add = (id: string) => {
    const glaze = chosen[id]
    const key = `${id}-${glaze}`
    setCart((c) => {
      const found = c.find((l) => l.key === key)
      return found ? c.map((l) => (l.key === key ? { ...l, qty: Math.min(9, l.qty + 1) } : l)) : [...c, { key, id, glaze, qty: 1 }]
    })
  }
  const change = (key: string, delta: number) =>
    setCart((c) => c.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0))

  const count = cart.reduce((n, l) => n + l.qty, 0)
  const subtotal = cart.reduce((n, l) => n + l.qty * PRODUCTS.find((p) => p.id === l.id)!.price, 0)
  const total = subtotal + (delivery === 'envio' && count > 0 ? SHIPPING : 0)
  const order =
    `Hola, Lumbre. Quiero pedir: ${cart
      .map((l) => `${l.qty} × ${PRODUCTS.find((p) => p.id === l.id)!.name} en ${glazeOf(l.glaze).name.toLowerCase()}`)
      .join(', ')}. ` +
    `${delivery === 'tienda' ? 'Lo recojo en el taller.' : 'Envío a domicilio en Alicante.'} Total: ${euro.format(total)}.`

  const ws = WORKSHOPS.find((w) => w.id === workshop)!
  const seatsMax = ws.left
  const workshopMsg = `Hola, Lumbre. Quiero apuntarme al taller de torno del ${ws.when.toLowerCase()} (${ws.hours}), ${seats} ${seats === 1 ? 'plaza' : 'plazas'}. Total: ${euro.format(seats * WORKSHOP_PRICE)}.`

  return (
    <div className="lumbre">
      <ConceptBar name="Lumbre" slug="lumbre" />

      <header className="lum-top">
        <a className="lum-top__brand" href="#inicio">
          lumbre
        </a>
        <nav aria-label="Secciones de Lumbre">
          <ul>
            <li>
              <a href="#piezas">Piezas</a>
            </li>
            <li>
              <a href="#talleres">Talleres</a>
            </li>
            <li>
              <a href="#taller">El taller</a>
            </li>
          </ul>
        </nav>
        <a className="lum-top__bag" href="#cesta">
          Cesta <span aria-live="polite">({count})</span>
        </a>
      </header>

      <section id="inicio" className="lum-hero" aria-labelledby="lum-title">
        <div className="lum-hero__text">
          <p className="lum-hero__kicker">Taller de cerámica en Alicante</p>
          <h1 id="lum-title">Hecha a mano, cocida a fuego lento.</h1>
          <p className="lum-hero__lead">
            Tazas, platos y jarrones que salen del torno y del horno uno a uno. Ninguna pieza es igual a otra: por eso
            nos gustan.
          </p>
          <div className="lum-hero__actions">
            <a className="lum-btn lum-btn--clay" href="#piezas">
              Ver las piezas
            </a>
            <a className="lum-btn lum-btn--line" href="#talleres">
              Reservar un taller
            </a>
          </div>
          <div className="lum-hero__kiln">
            <p className="lum-hero__temp" aria-label="1.240 grados">
              {kiln.toLocaleString('es-ES').replace(/^(\d)(\d{3})$/, '$1.$2')} °C
            </p>
            <p className="lum-hero__temp-label">Temperatura de la cocción del esmalte</p>
          </div>
        </div>
        <figure className="lum-hero__piece">
          <div className="lum-studio">
            <div className="lum-studio__light" aria-hidden="true" />
            <div className="lum-studio__shelf" aria-hidden="true">
              <Piece shape="bud" color={glazeOf('miel').color} uid="ls1" className="lum-studio__small" />
              <Piece shape="cup" color={glazeOf('nieve').color} uid="ls2" className="lum-studio__small" />
              <Piece shape="bowl" color={glazeOf('ceniza').color} uid="ls3" className="lum-studio__small" />
            </div>
            <div className="lum-wheel">
              <Piece shape="vase" color={glazeOf(heroGlaze).color} uid="lh" className="lum-hero__vase" shine />
              <svg className="lum-wheel__head" viewBox="0 0 300 70" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="lum-wheel-g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#d9cfc2" />
                    <stop offset="1" stopColor="#a89a8a" />
                  </linearGradient>
                </defs>
                <ellipse cx="150" cy="40" rx="146" ry="26" fill="#7d7064" />
                <ellipse cx="150" cy="32" rx="146" ry="26" fill="url(#lum-wheel-g)" />
                {[118, 92, 66, 40].map((rx, i) => (
                  <ellipse
                    key={rx}
                    className="lum-wheel__groove"
                    cx="150"
                    cy="32"
                    rx={rx}
                    ry={rx * 0.18}
                    fill="none"
                    stroke="#8f8274"
                    strokeWidth="1.4"
                    strokeDasharray={`${18 + i * 4} ${10 + i * 3}`}
                  />
                ))}
              </svg>
              <div className="lum-wheel__base" aria-hidden="true" />
            </div>
          </div>
          <figcaption>
            <span>Prueba los esmaltes: {glazeOf(heroGlaze).name.toLowerCase()}</span>
            <span className="lum-swatches" role="group" aria-label="Probar esmaltes">
              {GLAZES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={heroGlaze === g.id}
                  aria-label={g.name}
                  style={{ background: g.color }}
                  onClick={() => setHeroGlaze(g.id)}
                />
              ))}
            </span>
          </figcaption>
        </figure>
      </section>

      <section id="piezas" className="lum-shop" aria-labelledby="lum-shop-title">
        <div className="lum-wrap">
          <div className="lum-shop__head">
            <h2 id="lum-shop-title" className="lum-h2">
              Las piezas
            </h2>
            <div className="lum-tabs" role="group" aria-label="Filtrar por tipo">
              {KINDS.map((k) => (
                <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
                  {k.label}
                </button>
              ))}
            </div>
          </div>
          <ul className="lum-grid">
            {list.map((p) => {
              const g = glazeOf(chosen[p.id])
              return (
                <li key={p.id} className="lum-card">
                  <div className="lum-card__img">
                    <Piece shape={p.shape} color={g.color} uid={`lc-${p.id}`} />
                  </div>
                  <div className="lum-card__body">
                    <h3>{p.name}</h3>
                    <p className="lum-card__meta">
                      {p.size}, {euro.format(p.price)}
                    </p>
                    <p className="lum-card__glaze">Esmalte: {g.name.toLowerCase()}</p>
                    <span className="lum-swatches" role="group" aria-label={`Esmaltes de ${p.name}`}>
                      {p.glazes.map((id) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={chosen[p.id] === id}
                          aria-label={glazeOf(id).name}
                          style={{ background: glazeOf(id).color }}
                          onClick={() => setChosen((c) => ({ ...c, [p.id]: id }))}
                        />
                      ))}
                    </span>
                    <button type="button" className="lum-card__add" onClick={() => add(p.id)}>
                      Añadir a la cesta
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section id="cesta" className="lum-cart" aria-labelledby="lum-cart-title">
        <div className="lum-wrap lum-cart__grid">
          <div>
            <h2 id="lum-cart-title" className="lum-h2">
              Tu cesta
            </h2>
            <p>Sin pasarela de pago: el pedido nos llega por WhatsApp, te confirmamos que está la pieza y pagas al recogerla o al recibirla.</p>
          </div>
          <div className="lum-cart__box">
            {cart.length === 0 ? (
              <p className="lum-cart__empty">Todavía está vacía. Elige un esmalte y añade una pieza.</p>
            ) : (
              <ul className="lum-lines">
                {cart.map((l) => {
                  const p = PRODUCTS.find((x) => x.id === l.id)!
                  return (
                    <li key={l.key}>
                      <Piece shape={p.shape} color={glazeOf(l.glaze).color} uid={`ll-${l.key}`} className="lum-lines__img" />
                      <div>
                        <p className="lum-lines__name">{p.name}</p>
                        <p className="lum-lines__meta">
                          {glazeOf(l.glaze).name}, {euro.format(p.price)}
                        </p>
                      </div>
                      <div className="lum-stepper">
                        <button type="button" aria-label={`Quitar una ${p.name}`} onClick={() => change(l.key, -1)}>
                          −
                        </button>
                        <output>{l.qty}</output>
                        <button type="button" aria-label={`Añadir otra ${p.name}`} onClick={() => change(l.key, 1)}>
                          +
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
            <div className="lum-tabs" role="group" aria-label="Entrega">
              <button type="button" aria-pressed={delivery === 'tienda'} onClick={() => setDelivery('tienda')}>
                Recoger en el taller
              </button>
              <button type="button" aria-pressed={delivery === 'envio'} onClick={() => setDelivery('envio')}>
                Envío en Alicante, {euro.format(SHIPPING)}
              </button>
            </div>
            <p className="lum-cart__total">
              <span>Total</span>
              <span>{euro.format(total)}</span>
            </p>
            <button type="button" className="lum-btn lum-btn--clay" disabled={count === 0} onClick={() => setSheet('pedido')}>
              Pedir por WhatsApp
            </button>
          </div>
        </div>
      </section>

      <section id="talleres" className="lum-workshop" aria-labelledby="lum-ws-title">
        <div className="lum-wrap lum-workshop__grid">
          <div>
            <h2 id="lum-ws-title" className="lum-h2">
              Aprende a tornear
            </h2>
            <p>
              Tres horas con las manos en el barro, para empezar desde cero. Te llevas tus piezas a casa cuando salen del
              horno, unas tres semanas después.
            </p>
            <p className="lum-workshop__price">{euro.format(WORKSHOP_PRICE)} por persona, con el barro y las dos cocciones.</p>
          </div>
          <div className="lum-workshop__box">
            <fieldset>
              <legend>Elige un taller</legend>
              <div className="lum-sessions">
                {WORKSHOPS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    aria-pressed={workshop === w.id}
                    onClick={() => {
                      setWorkshop(w.id)
                      setSeats((n) => Math.min(n, w.left))
                    }}
                  >
                    <span className="lum-sessions__when">{w.when}</span>
                    <span>{w.hours}</span>
                    <span className="lum-sessions__left">
                      {w.left === 1 ? 'Queda 1 plaza' : `Quedan ${w.left} plazas`}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="lum-workshop__row">
              <span id="lum-seats">Plazas</span>
              <div className="lum-stepper" role="group" aria-labelledby="lum-seats">
                <button type="button" aria-label="Una plaza menos" onClick={() => setSeats((n) => Math.max(1, n - 1))}>
                  −
                </button>
                <output aria-live="polite">{seats}</output>
                <button type="button" aria-label="Una plaza más" onClick={() => setSeats((n) => Math.min(seatsMax, n + 1))}>
                  +
                </button>
              </div>
            </div>
            <button type="button" className="lum-btn lum-btn--clay" onClick={() => setSheet('taller')}>
              Reservar {seats === 1 ? 'plaza' : 'plazas'}, {euro.format(seats * WORKSHOP_PRICE)}
            </button>
          </div>
        </div>
      </section>

      <section id="taller" className="lum-process" aria-labelledby="lum-process-title">
        <div className="lum-wrap">
          <h2 id="lum-process-title" className="lum-h2">
            Del barro al horno
          </h2>
          <ol className="lum-steps">
            <li>
              <h3>Tornear</h3>
              <p>Cada pieza empieza como una bola de gres en el torno. Una taza lleva unos veinte minutos.</p>
            </li>
            <li>
              <h3>Secar</h3>
              <p>Una semana a la sombra, girándola cada día para que no se tuerza.</p>
            </li>
            <li>
              <h3>Primera cocción</h3>
              <p>A 950 grados. La pieza se vuelve porosa y lista para el esmalte.</p>
            </li>
            <li>
              <h3>Esmalte y segunda cocción</h3>
              <p>A 1.240 grados. El esmalte se funde y cada pieza toma su color definitivo.</p>
            </li>
          </ol>
          <div
            className="lum-kiln"
            role="img"
            aria-label="Temperatura del horno: la primera cocción llega a 950 grados y la del esmalte, a 1.240."
          >
            <div className="lum-kiln__bar">
              <span className="lum-kiln__mark" style={{ left: '73%' }}>
                <strong>950 °C</strong> Primera cocción
              </span>
              <span className="lum-kiln__mark lum-kiln__mark--end" style={{ left: '95.4%' }}>
                <strong>1.240 °C</strong> Esmalte
              </span>
            </div>
            <div className="lum-kiln__scale" aria-hidden="true">
              <span>0 °C</span>
              <span>1.300 °C</span>
            </div>
          </div>
          <div className="lum-care">
            <p>
              <strong>Cuidados.</strong> Todas las piezas van al lavavajillas y al microondas. Como son hechas a mano,
              pueden variar un poco de las imágenes.
            </p>
            <p>
              <strong>El taller.</strong> En Alicante, con visitas los sábados por la mañana. La dirección es de ejemplo:
              Lumbre no existe.
            </p>
          </div>
        </div>
      </section>

      <ConceptFooter slug="lumbre">
        <h2>Así sería la web de una tienda pequeña con nosotros.</h2>
        <p>
          Un catálogo que se cuida solo, colores que se prueban antes de comprar y pedidos por WhatsApp sin comisiones por
          venta. Los talleres se reservan desde la misma web.
        </p>
      </ConceptFooter>

      {sheet && (
        <PageSheet
          title={sheet === 'pedido' ? 'Así le llega el pedido a la tienda' : 'Así le llega la reserva del taller'}
          message={sheet === 'pedido' ? order : workshopMsg}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  )
}
