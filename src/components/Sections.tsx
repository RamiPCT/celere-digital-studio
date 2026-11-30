import {
  carePlans,
  commitments,
  faqs,
  launchOffer,
  marketing,
  plans,
  pricingNote,
  services,
  servicesExtra,
  steps,
  team,
} from '../content/home'
import { euros } from './concepts/DemoSheet'

// 1290 → "1.290 €" (Intl en es-ES no agrupa números de cuatro cifras)
const price = (n: number) => `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €`

export function Services() {
  return (
    <section id="servicios" className="section section--paper services" aria-labelledby="servicios-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="servicios-title" className="section-title">
            Qué hacemos por tu negocio
          </h2>
          <p className="section-lead">
            Pocas cosas y bien hechas. Todo lo diseñamos y lo programamos nosotros, sin plantillas ni plugins que
            haya que actualizar cada semana.
          </p>
        </div>
        <ul className="services__list">
          {services.map((s) => (
            <li key={s.name} className="services__item">
              <h3 className="services__name">{s.name}</h3>
              <p className="services__text">{s.text}</p>
              <p className="services__from">{s.from}</p>
            </li>
          ))}
        </ul>
        <p className="services__extra">{servicesExtra}</p>
      </div>
    </section>
  )
}

export function Marketing() {
  return (
    <section id="marketing" className="section section--ink marketing" aria-labelledby="marketing-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="marketing-title" className="section-title">
            {marketing.title}
          </h2>
          <p className="section-lead">{marketing.lead}</p>
        </div>

        <ol className="marketing__path">
          {marketing.services.map((s, i) => (
            <li key={s.name} className="marketing__item">
              <p className="marketing__stage">
                <span className="marketing__dot" aria-hidden="true">
                  {i + 1}
                </span>
                {s.stage}
              </p>
              <h3 className="marketing__name">{s.name}</h3>
              <p className="marketing__text">{s.text}</p>
              <ul className="marketing__includes">
                {s.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="marketing__price">{s.from}</p>
              {s.note && <p className="marketing__note">{s.note}</p>}
            </li>
          ))}
        </ol>

        <div className="marketing__foot">
          <div className="marketing__report">
            <h3 className="marketing__report-title">{marketing.report.title}</h3>
            <ul>
              {marketing.report.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="marketing__promise">
            <p>{marketing.promise}</p>
            <a className="btn btn--light" href="#contacto">
              Hablar de marketing
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Process() {
  return (
    <section id="proceso" className="section section--paper process" aria-labelledby="proceso-title">
      <div className="process__sticky">
      <div className="wrap">
        <div className="section-head">
          <h2 id="proceso-title" className="section-title">
            Cómo trabajamos, paso a paso
          </h2>
          <p className="section-lead">
            Sabrás en todo momento qué estamos haciendo, cuánto falta y cuánto cuesta.
          </p>
        </div>
        <ol className="process__steps">
          {steps.map((step, i) => (
            <li key={step.title} className="process__step">
              <span className="process__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="process__title">{step.title}</h3>
              <p className="process__text">{step.text}</p>
              <p className="process__when">{step.when}</p>
            </li>
          ))}
        </ol>
      </div>
      </div>
    </section>
  )
}

export function Pricing() {
  return (
    <section id="precios" className="section section--ink pricing" aria-labelledby="precios-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="precios-title" className="section-title">
            Precios claros desde el principio
          </h2>
          <p className="section-lead">
            Son precios de partida. Antes de empezar te damos un precio cerrado por escrito, y no cambia salvo que tú
            nos pidas más.
          </p>
        </div>

        <div className="plans">
          {plans.map((plan) => (
            <article key={plan.name} className="plan" aria-labelledby={`plan-${plan.price}`}>
              <h3 className="plan__name" id={`plan-${plan.price}`}>
                {plan.name}
              </h3>
              <p className="plan__price">
                <span className="plan__from">Desde</span> {price(plan.price)}
              </p>
              <p className="plan__for">{plan.forWhom}</p>
              <ul className="plan__includes">
                {plan.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="plan__time">Plazo habitual: {plan.time}</p>
            </article>
          ))}
        </div>

        <div className="care">
          <h3 className="care__title">Cuidado mensual, sin permanencia</h3>
          <ul className="care__list">
            {carePlans.map((c) => (
              <li key={c.name} className="care__item">
                <p className="care__name">{c.name}</p>
                <p className="care__text">{c.text}</p>
                <p className="care__price">{euros.format(c.price).replace(',00', '')}/mes</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="pricing__foot">
          {launchOffer.enabled && <p className="pricing__offer">{launchOffer.text}</p>}
          <p className="pricing__note">{pricingNote}</p>
          <a className="btn btn--light" href="#contacto">
            Pedir presupuesto cerrado
          </a>
        </div>
      </div>
    </section>
  )
}

export function Studio() {
  return (
    <section id="estudio" className="section section--paper studio" aria-labelledby="estudio-title">
      <div className="wrap studio__grid">
        <div className="studio__intro">
          <h2 id="estudio-title" className="section-title studio__title">
            Somos dos.
          </h2>
          <p className="section-lead">
            Un estudio pequeño a propósito. Una persona se ocupa del diseño, la marca y la comunicación; la otra, del
            código, la velocidad y de que todo funcione. Somos de Alicante y nos gusta ir a tu local: ver cómo trabajas
            antes de diseñar nada. Por eso hablas siempre con quien hace tu web.
          </p>
        </div>
        <ul className="studio__team">
          {team.map((member) => (
            <li key={member.role} className="studio__member">
              <h3 className="studio__role">{member.name ? `${member.name}, ${member.role.toLowerCase()}` : member.role}</h3>
              <p>{member.text}</p>
            </li>
          ))}
        </ul>
        <div className="studio__promises">
          <h3 className="studio__promises-title">Lo que te prometemos por escrito</h3>
          <ul>
            {commitments.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Faq() {
  return (
    <section id="preguntas" className="section section--paper faq" aria-labelledby="preguntas-title">
      <div className="wrap faq__grid">
        <h2 id="preguntas-title" className="section-title faq__title">
          Preguntas frecuentes
        </h2>
        <div className="faq__list">
          {faqs.map((item) => (
            <details key={item.q} className="faq__item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
