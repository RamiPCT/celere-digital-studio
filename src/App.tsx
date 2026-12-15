import type { ComponentType } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Work } from './components/Work'
import { Cases } from './components/Cases'
import { Faq, Marketing, Pricing, Process, Services, Studio } from './components/Sections'
import { Contact } from './components/Contact'
import { MobileBar } from './components/MobileBar'
import { Marquee } from './components/fx/Marquee'
import { useHomeMotion } from './components/fx/Motion'
import { LegalPage, isLegalPath } from './pages/Legal'
import { MunecosPage } from './pages/MunecosPage'
import { SalDeRocaPage } from './pages/concepts/SalDeRocaPage'
import { BarberiaNuevePage } from './pages/concepts/BarberiaNuevePage'
import { LumbrePage } from './pages/concepts/LumbrePage'

// Los conceptos son webs de negocios inventados: van sin la cabecera ni el pie de Célere.
const CONCEPTS: Record<string, ComponentType> = {
  '/trabajo/sal-de-roca': SalDeRocaPage,
  '/trabajo/barberia-nueve': BarberiaNuevePage,
  '/trabajo/lumbre': LumbrePage,
}

export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0].replace(/\/index\.html$/, '').replace(/\/+$/, '')
  return clean === '' ? '/' : clean
}

function Home() {
  useHomeMotion()
  return (
    <>
      <Hero />
      <Cases />
      <Work />
      <Services />
      <Marquee />
      <Marketing />
      <Process />
      <Pricing />
      <Studio />
      <Faq />
      <Contact />
      <MobileBar />
    </>
  )
}

function NotFound() {
  return (
    <section className="not-found wrap">
      <h1 className="not-found__title">Esta página no existe.</h1>
      <p>
        Puede que el enlace esté mal escrito o que la hayamos movido. <a href="/">Vuelve al inicio</a> o{' '}
        <a href="/#contacto">escríbenos</a>.
      </p>
    </section>
  )
}

export default function App({ path }: { path: string }) {
  const p = normalizePath(path)
  const Concept = CONCEPTS[p]
  if (Concept) {
    return (
      <main id="contenido" tabIndex={-1} className="concept-page">
        <Concept />
      </main>
    )
  }
  const page =
    p === '/' ? <Home /> : p === '/trabajo/munecos' ? <MunecosPage /> : isLegalPath(p) ? <LegalPage path={p} /> : <NotFound />
  return (
    <>
      <Header />
      <main id="contenido" tabIndex={-1}>
        {page}
      </main>
      <Footer />
    </>
  )
}
