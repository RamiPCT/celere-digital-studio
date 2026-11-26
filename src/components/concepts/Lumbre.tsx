import { useState } from 'react'
import { DemoSheet, euros } from './DemoSheet'

type Shape = 'cup' | 'plate' | 'bowl' | 'vase'

const PRODUCTS: { id: string; name: string; price: number; glaze: string; shape: Shape }[] = [
  { id: 'taza', name: 'Taza Brasa', price: 18, glaze: '#2f4ba0', shape: 'cup' },
  { id: 'plato', name: 'Plato Marea', price: 24, glaze: '#9fb6bf', shape: 'plate' },
  { id: 'cuenco', name: 'Cuenco Arena', price: 22, glaze: '#cfa66f', shape: 'bowl' },
  { id: 'jarron', name: 'Jarrón Ceniza', price: 46, glaze: '#5e5853', shape: 'vase' },
]
const SHIPPING = 4.5

function Piece({ shape, glaze }: { shape: Shape; glaze: string }) {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" focusable="false">
      {shape === 'cup' && (
        <>
          <path d="M30 22h34v30a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" fill={glaze} />
          <path d="M64 30h5a9 9 0 0 1 0 18h-5" fill="none" stroke={glaze} strokeWidth="5" />
        </>
      )}
      {shape === 'plate' && (
        <>
          <ellipse cx="50" cy="48" rx="38" ry="14" fill={glaze} />
          <ellipse cx="50" cy="45" rx="24" ry="8" fill="#ffffff" opacity="0.35" />
        </>
      )}
      {shape === 'bowl' && <path d="M18 34h64a32 30 0 0 1-64 0z" fill={glaze} />}
      {shape === 'vase' && (
        <path d="M42 10h16v8c0 6 14 12 14 30 0 14-9 22-22 22s-22-8-22-22c0-18 14-24 14-30z" fill={glaze} />
      )}
    </svg>
  )
}

export function Lumbre() {
  const [cart, setCart] = useState<Record<string, number>>({ taza: 2 })
  const [delivery, setDelivery] = useState<'tienda' | 'envio'>('tienda')
  const [sheet, setSheet] = useState(false)

  const lines = PRODUCTS.filter((p) => (cart[p.id] || 0) > 0)
  const count = lines.reduce((n, p) => n + cart[p.id], 0)
  const subtotal = lines.reduce((n, p) => n + cart[p.id] * p.price, 0)
  const total = subtotal + (delivery === 'envio' && count > 0 ? SHIPPING : 0)
  const change = (id: string, delta: number) =>
    setCart((c) => ({ ...c, [id]: Math.max(0, Math.min(9, (c[id] || 0) + delta)) }))

  const message =
    `Hola, Lumbre. Quiero pedir: ${lines.map((p) => `${cart[p.id]} × ${p.name}`).join(', ')}. ` +
    `${delivery === 'tienda' ? 'Lo recojo en la tienda.' : 'Envío a domicilio en Alicante.'} Total: ${euros.format(total)}.`

  return (
    <div className="cx cx-lumbre">
      <header className="cx-lumbre__top">
        <p className="cx-lumbre__brand">lumbre</p>
        <p className="cx-lumbre__bag" aria-live="polite">
          Cesta ({count})
        </p>
      </header>
      <p className="cx-lumbre__intro">Cerámica hecha a mano en nuestro taller. Piezas únicas: cada una sale distinta.</p>

      <ul className="cx-lumbre__grid">
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            <Piece shape={p.shape} glaze={p.glaze} />
            <p className="cx-lumbre__pname">{p.name}</p>
            <p className="cx-lumbre__price">{euros.format(p.price)}</p>
            <div className="cx-stepper cx-stepper--small">
              <button type="button" aria-label={`Quitar ${p.name} de la cesta`} onClick={() => change(p.id, -1)}>
                −
              </button>
              <output>{cart[p.id] || 0}</output>
              <button type="button" aria-label={`Añadir ${p.name} a la cesta`} onClick={() => change(p.id, 1)}>
                +
              </button>
            </div>
          </li>
        ))}
      </ul>

      <section className="cx-lumbre__checkout" aria-label="Tu pedido">
        <div className="cx-chips cx-chips--lumbre" role="group" aria-label="Entrega">
          <button type="button" aria-pressed={delivery === 'tienda'} onClick={() => setDelivery('tienda')}>
            Recoger en tienda
          </button>
          <button type="button" aria-pressed={delivery === 'envio'} onClick={() => setDelivery('envio')}>
            Envío en Alicante (+{euros.format(SHIPPING)})
          </button>
        </div>
        <p className="cx-lumbre__total">
          <span>Total</span>
          <span>{euros.format(total)}</span>
        </p>
        <button type="button" className="cx-lumbre__cta" disabled={count === 0} onClick={() => setSheet(true)}>
          Pedir por WhatsApp
        </button>
      </section>

      {sheet && <DemoSheet title="Así le llega a la tienda" message={message} onClose={() => setSheet(false)} />}
    </div>
  )
}
