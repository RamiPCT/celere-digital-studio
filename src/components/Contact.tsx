import { useRef, useState, type FormEvent } from 'react'
import { needs } from '../content/home'
import { formatPhone, site, whatsappLink } from '../site'
import { track, visitSource } from '../lib/track'

type Status = 'idle' | 'sending' | 'sent' | 'fallback' | 'error'

type Fields = { name: string; business: string; contact: string; need: string; message: string; consent: boolean }

const EMPTY: Fields = { name: '', business: '', contact: '', need: needs[0], message: '', consent: false }

export function Contact() {
  const [fields, setFields] = useState<Fields>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const startedAt = useRef<number>(0)
  const statusRef = useRef<HTMLParagraphElement>(null)

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    if (!startedAt.current) startedAt.current = Date.now()
    setFields((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const summary = () =>
    `Hola, Célere. Soy ${fields.name}${fields.business ? ` (${fields.business})` : ''}. Necesito: ${fields.need.toLowerCase()}.` +
    (fields.message ? ` ${fields.message}` : '') +
    ` Mi contacto: ${fields.contact}.`

  const validate = () => {
    const e: Partial<Record<keyof Fields, string>> = {}
    if (!fields.name.trim()) e.name = 'Escribe tu nombre.'
    if (!fields.contact.trim()) e.contact = 'Déjanos un email o un teléfono para responderte.'
    if (!fields.consent) e.consent = 'Necesitamos tu permiso para usar estos datos y responderte.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    const honeypot = (event.currentTarget.elements.namedItem('website') as HTMLInputElement | null)?.value || ''
    const source = visitSource()
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields,
          source,
          website: honeypot,
          elapsed: Date.now() - (startedAt.current || Date.now()),
        }),
      })
      if (res.ok) {
        setStatus('sent')
        track('lead_form', { need: fields.need, source })
        setFields(EMPTY)
      } else {
        setStatus(res.status === 422 ? 'error' : 'fallback')
      }
    } catch {
      setStatus('fallback')
    }
    window.setTimeout(() => statusRef.current?.focus(), 0)
  }

  const describe = (key: keyof Fields) => (errors[key] ? `error-${key}` : undefined)

  return (
    <section id="contacto" className="section section--ink contact" aria-labelledby="contacto-title">
      <div className="wrap contact__grid">
        <div className="contact__intro">
          <h2 id="contacto-title" className="section-title">
            Cuéntanos qué necesitas
          </h2>
          <p className="section-lead">
            Te respondemos en 24 horas laborables con una primera idea y un precio orientativo. Si prefieres hablar
            ya, escríbenos por WhatsApp.
          </p>
          <ul className="contact__direct">
            {site.whatsapp && (
              <li>
                <span className="contact__label">WhatsApp</span>
                <a
                  href={whatsappLink('Hola, Célere. Quiero información para la web de mi negocio.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('whatsapp_click', { place: 'contact' })}
                >
                  {formatPhone(site.whatsapp)}
                </a>
              </li>
            )}
            {site.email && (
              <li>
                <span className="contact__label">Email</span>
                <a href={`mailto:${site.email}`} onClick={() => track('email_click', { place: 'contact' })}>
                  {site.email}
                </a>
              </li>
            )}
            <li>
              <span className="contact__label">Instagram</span>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                {site.instagramHandle}
              </a>
            </li>
            <li>
              <span className="contact__label">Dónde</span>
              <span>Alicante y alrededores en persona; el resto de España, por videollamada.</span>
            </li>
          </ul>
        </div>

        <form className="form" noValidate onSubmit={onSubmit} aria-describedby="form-privacy">
          <div className="form__row">
            <label htmlFor="f-name">Nombre</label>
            <input
              id="f-name"
              name="name"
              autoComplete="name"
              value={fields.name}
              onChange={(e) => set('name', e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={describe('name')}
              required
            />
            {errors.name && (
              <p className="form__error" id="error-name">
                {errors.name}
              </p>
            )}
          </div>
          <div className="form__row">
            <label htmlFor="f-business">
              Negocio <span className="form__optional">(opcional)</span>
            </label>
            <input
              id="f-business"
              name="business"
              autoComplete="organization"
              value={fields.business}
              onChange={(e) => set('business', e.target.value)}
            />
          </div>
          <div className="form__row">
            <label htmlFor="f-contact">Email o teléfono</label>
            <input
              id="f-contact"
              name="contact"
              autoComplete="email"
              inputMode="email"
              value={fields.contact}
              onChange={(e) => set('contact', e.target.value)}
              aria-invalid={!!errors.contact}
              aria-describedby={describe('contact')}
              required
            />
            {errors.contact && (
              <p className="form__error" id="error-contact">
                {errors.contact}
              </p>
            )}
          </div>
          <div className="form__row">
            <label htmlFor="f-need">¿Qué necesitas?</label>
            <select id="f-need" name="need" value={fields.need} onChange={(e) => set('need', e.target.value)}>
              {needs.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="form__row">
            <label htmlFor="f-message">
              Cuéntanos un poco más <span className="form__optional">(opcional)</span>
            </label>
            <textarea
              id="f-message"
              name="message"
              rows={4}
              value={fields.message}
              onChange={(e) => set('message', e.target.value)}
            />
          </div>
          <div className="form__hp" aria-hidden="true">
            <label htmlFor="f-website">No rellenes este campo</label>
            <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="form__check">
            <input
              id="f-consent"
              type="checkbox"
              checked={fields.consent}
              onChange={(e) => set('consent', e.target.checked)}
              aria-invalid={!!errors.consent}
              aria-describedby={describe('consent')}
            />
            <label htmlFor="f-consent">
              Acepto que Célere use estos datos para responder a mi solicitud.
            </label>
          </div>
          {errors.consent && (
            <p className="form__error" id="error-consent">
              {errors.consent}
            </p>
          )}
          <p className="form__privacy" id="form-privacy">
            Responsable: Célere Digital Studio. Finalidad: contestar a tu consulta y, si lo pides, enviarte un
            presupuesto. No cedemos tus datos a nadie. Puedes acceder a ellos, corregirlos o borrarlos escribiéndonos.
            Más detalles en la <a href="/privacidad">política de privacidad</a>.
          </p>
          <button className="btn btn--light form__submit" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Enviando…' : 'Enviar solicitud'}
          </button>
          <p className="form__status" role="status" tabIndex={-1} ref={statusRef}>
            {status === 'sent' && 'Recibido. Te escribimos en un máximo de 24 horas laborables.'}
            {status === 'error' && 'No se ha podido enviar. Revisa los datos e inténtalo otra vez, o escríbenos por WhatsApp.'}
            {status === 'fallback' && (
              <>
                No hemos podido recibir el formulario.{' '}
                {site.whatsapp ? (
                  <a
                    href={whatsappLink(summary())}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('whatsapp_click', { place: 'form_fallback' })}
                  >
                    Envíanos lo mismo por WhatsApp
                  </a>
                ) : (
                  'Escríbenos por Instagram mientras tanto.'
                )}
              </>
            )}
          </p>
        </form>
      </div>
    </section>
  )
}
