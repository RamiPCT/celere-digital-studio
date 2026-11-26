// Función de Vercel: recibe el formulario de contacto y lo envía por email con Resend.
// Variables necesarias en Vercel: RESEND_API_KEY, CONTACT_TO_EMAIL y CONTACT_FROM_EMAIL
// (el remitente debe pertenecer a un dominio verificado en Resend).
// Sin esas variables responde 503 y la web ofrece enviar lo mismo por WhatsApp.

const LIMIT = 2000

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

const clean = (value) => String(value ?? '').trim().slice(0, LIMIT)

export async function POST(request) {
  let data
  try {
    data = await request.json()
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400)
  }

  // Trampas para bots: campo oculto relleno o envío en menos de 2 segundos.
  if (clean(data?.website) || Number(data?.elapsed) < 2000) return json({ ok: true })

  const name = clean(data?.name)
  const business = clean(data?.business)
  const contact = clean(data?.contact)
  const need = clean(data?.need)
  const message = clean(data?.message)
  const source = clean(data?.source).slice(0, 120)
  if (!name || !contact || data?.consent !== true) return json({ ok: false, error: 'missing_fields' }, 422)

  const key = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL
  if (!key || !to || !from) return json({ ok: false, error: 'not_configured' }, 503)

  const text = [
    `Nombre: ${name}`,
    `Negocio: ${business || '—'}`,
    `Contacto: ${contact}`,
    `Necesita: ${need || '—'}`,
    `Origen de la visita: ${source || 'desconocido'}`,
    '',
    message || '(sin mensaje)',
    '',
    'Consentimiento de privacidad: aceptado en el formulario.',
  ].join('\n')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Nueva solicitud web: ${name}${business ? ` (${business})` : ''}`,
      text,
      ...(contact.includes('@') ? { reply_to: contact } : {}),
    }),
  })

  if (!res.ok) return json({ ok: false, error: 'send_failed' }, 502)
  return json({ ok: true })
}

export function GET() {
  return json({ ok: false, error: 'method_not_allowed' }, 405)
}
