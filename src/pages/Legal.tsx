import { legalUpdated, owner } from '../content/legal'

type LegalPath = '/aviso-legal' | '/privacidad' | '/cookies'

const TITLES: Record<LegalPath, string> = {
  '/aviso-legal': 'Aviso legal',
  '/privacidad': 'Política de privacidad',
  '/cookies': 'Política de cookies',
}

function AvisoLegal() {
  return (
    <>
      <h2>Quién es el titular</h2>
      <p>
        Esta web pertenece a {owner.holder}, con NIF {owner.nif} y domicilio en {owner.address}. Puedes escribirnos a{' '}
        {owner.email}.{owner.registry ? ` Inscripción: ${owner.registry}.` : ''} Usamos el nombre comercial Célere
        Digital Studio.
      </p>
      <h2>Uso de la web</h2>
      <p>
        Al navegar por esta web aceptas usarla de buena fe y sin dañarla. Los proyectos marcados como «concepto» son
        demostraciones con negocios ficticios: ningún nombre, precio ni reserva corresponde a un negocio real.
      </p>
      <h2>Propiedad intelectual</h2>
      <p>
        El diseño, los textos, el logotipo y el código de esta web son de Célere Digital Studio, salvo las
        tipografías, que se usan con sus licencias abiertas. No puedes copiarlos para usarlos con fines comerciales
        sin nuestro permiso.
      </p>
      <h2>Enlaces a otras webs</h2>
      <p>
        Enlazamos a WhatsApp e Instagram para que puedas escribirnos. No somos responsables del contenido ni de las
        políticas de esas plataformas.
      </p>
      <h2>Legislación aplicable</h2>
      <p>
        Esta web se rige por la ley española. Para cualquier conflicto, y salvo que la ley establezca otra cosa, son
        competentes los juzgados y tribunales de Alicante.
      </p>
    </>
  )
}

function Privacidad() {
  return (
    <>
      <h2>Responsable</h2>
      <p>
        {owner.holder} (Célere Digital Studio), NIF {owner.nif}, {owner.address}. Contacto: {owner.email}.
      </p>
      <h2>Qué datos tratamos y para qué</h2>
      <p>
        Los que nos das en el formulario (nombre, negocio, email o teléfono y tu mensaje) o al escribirnos por
        WhatsApp, email o Instagram. Los usamos para contestarte y, si nos lo pides, prepararte un presupuesto. Si
        llegamos a trabajar juntos, también para gestionar el proyecto y la facturación.
      </p>
      <h2>Base legal</h2>
      <p>
        Tu consentimiento al enviar el formulario y, cuando nos pides un presupuesto, la aplicación de medidas
        precontractuales a petición tuya. Si contratas, la ejecución del contrato y las obligaciones legales, como
        las fiscales.
      </p>
      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Si no llegamos a trabajar juntos, como máximo doce meses desde tu último mensaje. Si eres cliente, durante la
        relación y después el tiempo que exija la ley.
      </p>
      <h2>Con quién los compartimos</h2>
      <p>
        No vendemos ni cedemos tus datos. Los guardan por encargo nuestro los proveedores que hacen funcionar la web
        (alojamiento y envío de correo), que pueden estar fuera de la Unión Europea con las garantías que exige el
        RGPD. Si nos escribes por WhatsApp o Instagram, también se aplican las políticas de Meta.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedirnos acceder a tus datos, corregirlos, borrarlos, limitar su uso, oponerte a él o llevártelos,
        escribiendo a {owner.email}. Si crees que no los tratamos bien, puedes reclamar ante la Agencia Española de
        Protección de Datos (aepd.es).
      </p>
      <h2>Medición de visitas</h2>
      <p>
        Contamos visitas y contactos de forma agregada y sin cookies: no sabemos quién eres ni te seguimos por otras
        webs.
      </p>
    </>
  )
}

function Cookies() {
  return (
    <>
      <h2>Esta web no usa cookies</h2>
      <p>
        No instalamos cookies propias ni de terceros en tu navegador, por eso no te mostramos ningún aviso para
        aceptarlas. La medición de visitas, cuando está activa, funciona sin cookies y con datos agregados.
      </p>
      <h2>Si esto cambia</h2>
      <p>
        Si algún día añadimos herramientas que necesiten cookies, por ejemplo para medir campañas de publicidad,
        actualizaremos esta página y te pediremos permiso antes de instalarlas.
      </p>
    </>
  )
}

export function LegalPage({ path }: { path: LegalPath }) {
  return (
    <article className="legal wrap">
      <p className="legal__back">
        <a href="/">Volver al inicio</a>
      </p>
      <h1 className="legal__title">{TITLES[path]}</h1>
      <p className="legal__updated">Última actualización: {legalUpdated}.</p>
      <div className="legal__body">
        {path === '/aviso-legal' && <AvisoLegal />}
        {path === '/privacidad' && <Privacidad />}
        {path === '/cookies' && <Cookies />}
      </div>
    </article>
  )
}

export function isLegalPath(path: string): path is LegalPath {
  return path in TITLES
}
