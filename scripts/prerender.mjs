// Genera el HTML final de cada página a partir del build de servidor (SSR).
// Se ejecuta en `npm run build` después de `vite build` y `vite build --ssr`.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(root, process.env.PRERENDER_DIST || 'dist')
const ssrDir = path.resolve(root, process.env.PRERENDER_SSR_DIR || 'dist-ssr')
const ssrEntry = path.join(ssrDir, process.env.PRERENDER_SSR_FILE || 'entry-server.js')

const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<!--app-html-->') || !template.includes('<!--app-head-->')) {
  throw new Error('index.html no tiene los marcadores <!--app-head--> y <!--app-html-->')
}

const { render, routes, siteUrl } = await import(pathToFileURL(ssrEntry).href)

// Vercel Web Analytics (sin cookies). Activadlo en el panel de Vercel y poned VITE_VERCEL_ANALYTICS=1.
const analytics =
  process.env.VITE_VERCEL_ANALYTICS === '1' ? '\n    <script defer src="/_vercel/insights/script.js"></script>' : ''

for (const route of routes) {
  const { html, head } = render(route.path)
  const page = template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace('<!--app-head-->', () => head + analytics)
    .replace('<!--app-html-->', () => html)
  const file = route.file
    ? path.join(dist, route.file)
    : route.path === '/'
      ? path.join(dist, 'index.html')
      : path.join(dist, route.path.slice(1), 'index.html')
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.writeFile(file, page)
  console.log(`prerender  ${route.path.padEnd(14)} → ${path.relative(root, file)}`)
}

const indexable = routes.filter((r) => !r.noindex)
const today = new Date().toISOString().slice(0, 10)
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  indexable
    .map((r) => `  <url><loc>${siteUrl}${r.path === '/' ? '/' : r.path}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n') +
  '\n</urlset>\n'
await fs.writeFile(path.join(dist, 'sitemap.xml'), sitemap)
await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
console.log('prerender  sitemap.xml y robots.txt')

if (!process.env.PRERENDER_KEEP_SSR) await fs.rm(ssrDir, { recursive: true, force: true })
