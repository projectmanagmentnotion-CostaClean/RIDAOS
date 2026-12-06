const DTI_ORIGIN = 'https://dti.ridaosprint.com'
const DTI_HOSTS = new Set([
  'dti.ridaosprint.com',
  'ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app',
])
const LEGACY_ORIGIN = 'https://ridaos.vercel.app'
const PUBLIC_INDEXABLE_PATHS = [
  '/',
  '/catalogo',
  '/catalogo/dti',
  '/catalogo/rotulacion',
  '/catalogo/textil',
  '/catalogo/pegatinas',
  '/catalogo/tarjetas',
  '/catalogo/flyers',
  '/catalogo/vinilo-impreso',
  '/producto/dti-por-metro',
  '/producto/pegatinas-personalizadas',
  '/producto/tarjetas-visita',
  '/producto/flyers-personalizados',
  '/producto/vinilo-impreso',
  '/producto/rotulacion-furgonetas',
  '/producto/textil-personalizado',
  '/servicios/wrapping',
  '/servicios/ppf',
  '/servicios/rotulacion-comercial',
  '/servicios/carteleria',
  '/servicios/neones',
  '/servicios/lonas-carteleria',
  '/servicios/escaparates',
  '/servicios/diseno-grafico',
  '/guia',
  '/contacto',
  '/ayuda',
  '/legal',
]

export function isDtiSeoHost(hostname) {
  return DTI_HOSTS.has(String(hostname ?? '').trim().toLowerCase().replace(/\.$/, ''))
}

function legacySitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_INDEXABLE_PATHS.map((path) => `  <url>\n    <loc>${LEGACY_ORIGIN}${path}</loc>\n  </url>`).join('\n')}\n</urlset>\n`
}

export function getRobotsTxtForHost(hostname) {
  const sitemapOrigin = isDtiSeoHost(hostname) ? DTI_ORIGIN : LEGACY_ORIGIN
  return `User-agent: *\nAllow: /\n\nDisallow: /admin\nDisallow: /mi-cuenta\nDisallow: /checkout\nDisallow: /carrito\nDisallow: /presupuesto\n\nSitemap: ${sitemapOrigin}/sitemap.xml\n`
}

export function getSitemapXmlForHost(hostname) {
  if (!isDtiSeoHost(hostname)) return legacySitemap()

  const paths = ['/', '/producto/dti-por-metro']
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url>\n    <loc>${DTI_ORIGIN}${path}</loc>\n  </url>`).join('\n')}\n</urlset>\n`
}
