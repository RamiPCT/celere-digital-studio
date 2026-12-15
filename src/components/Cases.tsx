import { Fragment, useState, type CSSProperties } from 'react'
import { cases, type ClientCase } from '../content/cases'
import { track } from '../lib/track'

// Casos reales: cada uno con sus pantallas de verdad (móvil y escritorio) y lo que hicimos, contado sin adornos.

function CaseStudy({ c, index }: { c: ClientCase; index: number }) {
  const [shot, setShot] = useState(0)
  const current = c.phone[shot]

  return (
    <article className={`case case--${c.id}${index % 2 ? ' case--flip' : ''}`} style={{ '--case-accent': c.accent } as CSSProperties} aria-labelledby={`case-${c.id}`}>
      <div className="case__media">
        <div className="case__screens">
        <figure className="case__desktop">
          <div className="case__browser" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <img src={c.desktop.src} alt={c.desktop.alt} width={1440} height={900} loading="lazy" decoding="async" />
        </figure>
        <figure className="case__phone">
          <div className="case__phone-frame">
            <img key={current.src} src={current.src} alt={current.alt} width={540} height={1168} loading="lazy" decoding="async" />
          </div>
        </figure>
        </div>
        <div className="case__shots" role="group" aria-label={`Pantallas de ${c.name}`}>
          {c.phone.map((s, i) => (
            <button
              key={s.src}
              type="button"
              className="case__shot"
              aria-pressed={shot === i}
              onClick={() => {
                setShot(i)
                track('case_shot', { case: c.id, shot: s.label })
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="case__body">
        <p className="case__kind">Proyecto real para un cliente</p>
        <h3 className="case__name" id={`case-${c.id}`}>
          {c.name}
        </h3>
        <p className="case__meta">
          {c.sector} · {c.place}
        </p>
        {c.status && (
          <p className="case__status">
            <i aria-hidden="true" />
            {c.status}
          </p>
        )}
        <p className="case__intro">{c.intro}</p>

        <div className="case__block">
          <h4>El punto de partida</h4>
          <p>{c.start}</p>
        </div>
        <div className="case__block">
          <h4>Lo que construimos</h4>
          <ul className="case__built">
            {c.built.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div className="case__block">
          <h4>En el día a día</h4>
          <p>{c.daily}</p>
        </div>

        <ul className="case__tags" aria-label="Incluye">
          {c.includes.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <div className="case__links">
          {c.href && (
            <a className="btn btn--dark-solid" href={c.href} target="_blank" rel="noopener" onClick={() => track('case_open', { case: c.id })}>
              {c.hrefLabel}
            </a>
          )}
          <a className="text-link" href="#contacto">
            Quiero algo así para mi negocio
          </a>
        </div>
      </div>
    </article>
  )
}

export function Cases() {
  return (
    <section id="clientes" className="section section--paper cases" aria-labelledby="clientes-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="clientes-title" className="section-title">
            Proyectos reales
          </h2>
          <p className="section-lead">
            Negocios de verdad que ya trabajan con lo que construimos: la web, las reservas y, cuando hace falta, el sistema del local.
          </p>
        </div>
        <div className="cases__list">
          {cases.map((c, i) => (
            <Fragment key={c.id}>
              <CaseStudy c={c} index={i} />
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
