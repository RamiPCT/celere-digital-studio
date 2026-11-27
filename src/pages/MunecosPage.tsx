import { MunecosGame } from '../components/game/MunecosGame'
import { track } from '../lib/track'

export function MunecosPage() {
  return (
    <>
      <section className="section section--ink munecos-hero" aria-labelledby="munecos-title">
        <div className="wrap">
          <p className="work__kind work__kind--propio">Proyecto propio</p>
          <h1 id="munecos-title" className="munecos-hero__title">
            Los muñecos de Célere
          </h1>
          <p className="munecos-hero__lead">
            Fueron lo primero que programamos para nuestra web. Ahora tienen su propio juego: pilota el avión, suéltales
            código y caza todos los que puedas en un minuto. Ellos esquivan. Cuando acabes, reta a alguien a superarte.
          </p>
        </div>
      </section>

      <section className="munecos-play" aria-label="El juego">
        <div className="wrap">
          <MunecosGame />
        </div>
      </section>

      <section className="section section--ink munecos-how" aria-labelledby="munecos-how-title">
        <div className="wrap munecos-how__grid">
          <div>
            <h2 id="munecos-how-title" className="section-title">
              Cómo está hecho
            </h2>
            <p className="section-lead">
              Sin librerías ni motores de juegos: el navegador dibuja cada fotograma y nosotros le decimos qué pintar.
            </p>
          </div>
          <ul className="munecos-how__list">
            <li>
              <h3>Muñecos que piensan un poco</h3>
              <p>Cada muñeco calcula dónde caerá tu código y corre hacia el otro lado. En cada oleada reaccionan antes.</p>
            </li>
            <li>
              <h3>Cinco tipos de muñeco</h3>
              <p>
                Los de siempre, los rápidos con gorra, los del casco (dos golpes), el gigante (tres) y el dorado, que vale
                10 puntos y se escapa si no lo pillas.
              </p>
            </li>
            <li>
              <h3>Combos y globos</h3>
              <p>
                Caza seguido para multiplicar hasta por cinco. Atraviesa los globos para conseguir ráfaga, bombas, cámara
                lenta o cinco segundos más.
              </p>
            </li>
            <li>
              <h3>Retos para compartir</h3>
              <p>Al acabar, «Retar a alguien» manda tu puntuación con un enlace: quien lo abra juega para superarte.</p>
            </li>
            <li>
              <h3>El giroscopio del móvil</h3>
              <p>Al inclinar el teléfono, los muñecos o tu avión se mueven hacia ese lado. En iPhone, el navegador te pide permiso antes.</p>
            </li>
            <li>
              <h3>Teclado y movimiento reducido</h3>
              <p>Se juega también con flechas y espacio. Si tu sistema pide menos movimiento, los muñecos esperan quietos.</p>
            </li>
            <li>
              <h3>Cuidado con la batería</h3>
              <p>Cuando el juego sale de la pantalla o cambias de pestaña, se pausa solo y deja de dibujar.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section section--paper munecos-why" aria-labelledby="munecos-why-title">
        <div className="wrap munecos-why__grid">
          <h2 id="munecos-why-title" className="section-title">
            ¿Y esto para qué sirve en la web de un negocio?
          </h2>
          <div>
            <p className="section-lead">
              Un detalle que se puede tocar hace que la gente se acuerde de una web y la comparta: un juego para que los
              niños esperen la comida, un rasca y gana para una promoción o una carta que se ilumina al pasar el dedo.
            </p>
            <p className="munecos-why__text">
              Lo hacemos sin que la web pierda velocidad: este juego entero pesa menos que una foto.
            </p>
            <a className="btn btn--dark" href="/#contacto" onClick={() => track('cta_click', { place: 'munecos' })}>
              Quiero algo así
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
