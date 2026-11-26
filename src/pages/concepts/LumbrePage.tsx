import { useState } from 'react'
import { ConceptBar, ConceptFooter, PageSheet, euro } from './ConceptFrame'

// Concepto: taller de cerámica inventado. Piezas, precios y talleres son de ejemplo.

type Shape = 'cup' | 'mug' | 'plate' | 'flat' | 'bowl' | 'deep' | 'vase' | 'bud'
type Kind = 'tazas' | 'platos' | 'cuencos' | 'jarrones'

const GLAZES = [
  { id: 'cobalto', name: 'Cobalto', color: '#2f4ba0' },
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

function Piece({ shape, color, className }: { shape: Shape; color: string; className?: string }) {
  const light = color === '#ecebe7'
  const shade = light ? '#cfccc5' : 'rgba(0,0,0,0.18)'
  return (
    <svg className={className} viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="90" rx="38" ry="5" fill="rgba(61,43,34,0.12)" />
      {shape === 'cup' && (
        <>
          <path d="M34 30h44v32a18 18 0 0 1-18 18h-8a18 18 0 0 1-18-18z" fill={color} />
          <path d="M78 38h6a11 11 0 0 1 0 22h-6" fill="none" stroke={color} strokeWidth="6" />
          <ellipse cx="56" cy="30" rx="22" ry="5" fill={shade} />
        </>
      )}
      {shape === 'mug' && (
        <>
          <path d="M36 22h40v52a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8z" fill={color} />
          <path d="M76 32h7a12 12 0 0 1 0 24h-7" fill="none" stroke={color} strokeWidth="7" />
          <ellipse cx="56" cy="22" rx="20" ry="4.5" fill={shade} />
        </>
      )}
      {shape === 'plate' && (
        <>
          <ellipse cx="60" cy="64" rx="50" ry="18" fill={color} />
          <ellipse cx="60" cy="60" rx="32" ry="10" fill={shade} />
        </>
      )}
      {shape === 'flat' && (
        <>
          <ellipse cx="60" cy="66" rx="54" ry="14" fill={color} />
          <ellipse cx="60" cy="63" rx="40" ry="8" fill={shade} />
        </>
      )}
      {shape === 'bowl' && (
        <>
          <path d="M24 44h72a36 34 0 0 1-72 0z" fill={color} />
          <ellipse cx="60" cy="44" rx="36" ry="7" fill={shade} />
        </>
      )}
      {shape === 'deep' && (
        <>
          <path d="M14 38h92c0 30-20 46-46 46S14 68 14 38z" fill={color} />
          <ellipse cx="60" cy="38" rx="46" ry="8" fill={shade} />
        </>
      )}
      {shape === 'vase' && (
        <path d="M50 8h20v10c0 8 20 16 20 40 0 18-12 28-30 28S30 76 30 58c0-24 20-32 20-40z" fill={color} />
      )}
      {shape === 'bud' && (
        <path d="M54 24h12v8c0 6 14 12 14 28 0 14-9 24-20 24S40 74 40 60c0-16 14-22 14-28z" fill={color} />
      )}
    </svg>
  )
}

const VASE = 'M50 8h20v10c0 8 20 16 20 40 0 18-12 28-30 28S30 76 30 58c0-24 20-32 20-40z'

/** El jarrón de la portada: un brillo lo recorre, como si girase en el torno. */
function HeroVase({ color }: { color: string }) {
  return (
    <svg className="lum-hero__vase" viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="lum-vase-clip">
          <path d={VASE} />
        </clipPath>
        <linearGradient id="lum-shine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lum-shade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity="0.26" />
          <stop offset="0.42" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.34" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="90" rx="34" ry="4.5" fill="rgba(61,43,34,0.16)" />
      <path className="lum-hero__glaze" d={VASE} fill={color} />
      <g clipPath="url(#lum-vase-clip)">
        <rect x="30" y="0" width="60" height="100" fill="url(#lum-shade)" />
        <rect className="lum-hero__shine" x="12" y="0" width="16" height="100" fill="url(#lum-shine)" />
      </g>
    </svg>
  )
}

export function LumbrePage() {
  const [heroGlaze, setHeroGlaze] = useState<GlazeId>('cobalto')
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
          <h1 id="lum-title">Cerámica de taller, cocida a 1.240 grados.</h1>
          <p className="lum-hero__lead">
            Tazas, platos y jarrones hechos a mano en Alicante. Cada pieza sale del horno un poco distinta: por eso nos
            gustan.
          </p>
          <a className="lum-btn lum-btn--clay" href="#piezas">
            Ver las piezas
          </a>
        </div>
        <figure className="lum-hero__piece">
          <div className="lum-hero__stage">
            <HeroVase color={glazeOf(heroGlaze).color} />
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
                    <Piece shape={p.shape} color={g.color} />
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
                      <Piece shape={p.shape} color={glazeOf(l.glaze).color} className="lum-lines__img" />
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
