# Célere Digital Studio · web

Web del estudio: React 19 + Vite + TypeScript, prerenderizada (el HTML de cada página se genera al compilar) y desplegada en Vercel.

## Comandos

```bash
npm install
npm run dev       # desarrollo en http://localhost:5173
npm run build     # tsc + build de cliente + build de servidor + prerender → dist/
npm run preview   # sirve dist/ para probar el resultado final
```

## Cómo está organizada

| Ruta | Para qué sirve |
| --- | --- |
| `src/content/home.ts` | Textos, servicios, precios, pasos, preguntas frecuentes y equipo. Se edita aquí, no en los componentes. |
| `src/content/projects.ts` | Portfolio. Cada proyecto lleva su tipo: `real`, `propio` o `concepto`. |
| `src/content/legal.ts` | Datos del titular para el aviso legal y la privacidad. **Completar antes de publicar.** |
| `src/components/` | Secciones de la página. `concepts/` contiene las demos del móvil (negocios ficticios) y `game/` el juego de los muñecos. |
| `src/pages/concepts/` | Webs completas de cada concepto: `/trabajo/sal-de-roca`, `/trabajo/barberia-nueve` y `/trabajo/lumbre`. Van sin la cabecera de Célere y con `noindex`. |
| `src/pages/MunecosPage.tsx` | Página del juego, `/trabajo/munecos`. |
| `src/styles/` | Sistema visual: `base.css` (tokens y tipografía), `layout.css`, `hero.css`, `work.css`, `sections.css`, `concepts.css` (identidad de cada concepto) y `game.css`. |
| `src/entry-server.tsx` + `scripts/prerender.mjs` | Generan el HTML de cada ruta en el build (SEO y carga rápida). |
| `src/seo.ts` | Títulos, descripciones, Open Graph y datos estructurados por página. |
| `api/contact.js` | Función de Vercel que envía el formulario por email (Resend). |
| `public/brand/` | Logotipo en SVG: principal, wordmark e isotipo, en negro y en blanco. |
| `public/fonts/` | Tipografías propias (Celere Display y Fira Sans) con sus licencias. |
| `scripts/brand/` | Scripts que generan el logotipo a partir de su geometría. |

## Variables de entorno (Vercel → Settings → Environment Variables)

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `VITE_WHATSAPP_PHONE` | Sí | Número de WhatsApp, solo dígitos con prefijo (34…). |
| `VITE_SITE_URL` | Al tener dominio | URL definitiva sin barra final. Se usa en canonical, sitemap y Open Graph. |
| `VITE_CONTACT_EMAIL` | Recomendada | Email que se muestra en la web. |
| `VITE_VERCEL_ANALYTICS` | Opcional | `1` para añadir Vercel Web Analytics (sin cookies). Activadlo antes en el panel. |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Para el formulario | Sin ellas el formulario ofrece enviar lo mismo por WhatsApp. |

## Medición

Sin cookies. Con `VITE_VERCEL_ANALYTICS=1` (y Web Analytics activado en un plan Pro, que es el que admite eventos personalizados) se registran estos eventos:

| Evento | Cuándo |
| --- | --- |
| `cta_click` | Clic en «Pedir presupuesto» de la cabecera o en el botón principal de la portada |
| `whatsapp_click`, `email_click` | Clic en WhatsApp o en el email (con el lugar de la página) |
| `project_view` | Cambio de proyecto en la sección Trabajo |
| `lead_form` | Formulario enviado (necesidad y origen de la visita) |
| `campaign_visit` | Visita que llega con `utm_source` en el enlace |

El email de cada solicitud incluye el origen de la visita: los parámetros UTM del enlace o, si no hay, el dominio desde el que se llegó. Usad siempre enlaces con UTM, por ejemplo `?utm_source=instagram&utm_medium=bio` en la biografía o `?utm_source=qr&utm_medium=impreso&utm_campaign=revision` en las hojas que dejáis en los negocios.

## Antes de publicar en producción

1. Completar `src/content/legal.ts` (titular, NIF, dirección, email).
2. Añadir nombres (y fotos, si queréis) del equipo en `src/content/home.ts`.
3. Revisar precios y la oferta de lanzamiento en `src/content/home.ts`.
4. Configurar el dominio y `VITE_SITE_URL`.
5. Pasar la web comercial a un plan de Vercel que permita uso comercial (Hobby es solo para uso personal).
6. `npm run build` sin errores y revisión en la URL de vista previa.

## Reglas del portfolio

- `concepto`: negocio inventado. Nunca con nombres, reseñas o datos de negocios reales.
- `propio`: proyecto vuestro (por ejemplo, esta web).
- `real`: solo con permiso por escrito del cliente.
