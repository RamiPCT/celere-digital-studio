import { useRef, useState, type ComponentType, type KeyboardEvent } from 'react'
import { kindLabel, projects, type ProjectId } from '../content/projects'
import { SalDeRoca } from './concepts/SalDeRoca'
import { BarberiaNueve } from './concepts/BarberiaNueve'
import { Lumbre } from './concepts/Lumbre'
import { EsteSitio } from './concepts/EsteSitio'
import { MunecosGame } from './game/MunecosGame'
import { track } from '../lib/track'
import { Phone } from './Phone'
import { WorkIcon } from './WorkIcon'

const DEMOS: Record<ProjectId, ComponentType> = {
  sal: SalDeRoca,
  nueve: BarberiaNueve,
  lumbre: Lumbre,
  munecos: () => <MunecosGame compact />,
  sitio: EsteSitio,
}

export function Work() {
  const [active, setActive] = useState<ProjectId>(projects[0].id)
  const tabRefs = useRef<Partial<Record<ProjectId, HTMLButtonElement | null>>>({})
  const project = projects.find((p) => p.id === active)!
  const Demo = DEMOS[active]
  const isSite = active === 'sitio'

  const select = (id: ProjectId, focus = false) => {
    setActive(id)
    track('project_view', { project: id })
    if (focus) tabRefs.current[id]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = projects.findIndex((p) => p.id === active)
    const keys: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: projects.length - 1,
    }
    if (!(e.key in keys)) return
    e.preventDefault()
    const next = (keys[e.key] + projects.length) % projects.length
    select(projects[next].id, true)
  }

  return (
    <section id="trabajo" className="section section--ink work" aria-labelledby="trabajo-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="trabajo-title" className="section-title">
            Conceptos que puedes tocar
          </h2>
          <p className="section-lead">
            Negocios de ejemplo que hemos diseñado y programado de principio a fin. Funcionan de verdad: reserva
            mesa, elige hora o llena la cesta.
          </p>
        </div>

        <div className="work__layout">
          <div className="work__tabs" role="tablist" aria-label="Proyectos" aria-orientation="vertical" onKeyDown={onKeyDown}>
            {projects.map((p) => (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[p.id] = el
                }}
                type="button"
                role="tab"
                id={`tab-${p.id}`}
                aria-controls="panel-proyecto"
                aria-selected={active === p.id}
                tabIndex={active === p.id ? 0 : -1}
                className={`work__tab work__tab--${p.id}`}
                onClick={() => select(p.id)}
              >
                <span className="work__app">
                  <WorkIcon id={p.id} />
                </span>
                <span className="work__tab-text">
                  <span className="work__tab-name">{p.name}</span>
                  <span className="work__tab-sector">{p.sector}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="work__panel" role="tabpanel" id="panel-proyecto" aria-labelledby={`tab-${active}`}>
            {isSite ? (
              <div className="device device--browser">
                <div className="device__bar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="device__screen" key={active}>
                  <Demo />
                </div>
              </div>
            ) : (
              <Phone>
                <div className="device__screen" key={active}>
                  <Demo />
                </div>
              </Phone>
            )}
            <div className="work__info">
              <p className={`work__kind work__kind--${project.kind}`}>{kindLabel[project.kind]}</p>
              <h3 className="work__name">{project.name}</h3>
              <p className="work__summary">{project.summary}</p>
              <ul className="work__shows">
                {project.shows.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <div className="work__links">
                {project.href && (
                  <a className="btn btn--light" href={project.href} onClick={() => track('project_open', { project: project.id })}>
                    {project.hrefLabel}
                  </a>
                )}
                <a className="text-link" href="#contacto">
                  Quiero algo así para mi negocio
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
