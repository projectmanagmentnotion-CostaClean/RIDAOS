import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { createReadStream, existsSync } from 'node:fs'
import path from 'node:path'
import { getRobotsTxtForHost, getSitemapXmlForHost } from './src/lib/seoAssets.mjs'

function privateReviewAssets(): Plugin {
  const attach = (server: { middlewares: { use: (handler: (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, next: () => void) => void) => void } }) => {
    server.middlewares.use((request, response, next) => {
      const url = request.url?.split('?')[0] ?? ''
      if (url.includes('/review-assets/') || url.includes('/phase11b-automotive.local/') || url.includes('/phase11b-references.local/')) {
        response.writeHead(404).end(); return
      }
      if (url.startsWith('/__private-review-original/')) {
        const host = (request.headers.host ?? '').split(':')[0]
        const peer = request.socket.remoteAddress ?? ''
        const match = /^\/__private-review-original\/(vehicle-(?:0[1-9]|1[0-2])-(?:desktop|mobile)\.webp)$/.exec(url)
        if (process.env.RIDAOS_PRIVATE_ASSET_REVIEW !== '1' || !['localhost', '127.0.0.1'].includes(host) ||
          !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer) || !match || !['GET', 'HEAD'].includes(request.method ?? '')) {
          response.writeHead(404).end(); return
        }
        const file = path.resolve('review-assets/originals', match[1])
        if (!existsSync(file)) { response.writeHead(404).end(); return }
        response.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
        if (request.method === 'HEAD') response.end()
        else createReadStream(file).pipe(response)
        return
      }
      if (!url.startsWith('/__private-review/')) return next()
      const host = (request.headers.host ?? '').split(':')[0]
      const peer = request.socket.remoteAddress ?? ''
      const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer)
      const match = /^\/__private-review\/(vehicle-(?:0[1-9]|1[0-2])-(?:desktop|mobile|thumb|reference-[12])\.webp)$/.exec(url)
      const historical = /^\/__private-review\/(pair-(?:04|06|17)-(?:lateral|trasera)\.webp)$/.exec(url)
      const secondReference = /^\/__private-review\/vehicle-(08|10)-reference-2\.webp$/.test(url)
      if (process.env.RIDAOS_PRIVATE_ASSET_REVIEW !== '1' || !loopback || !['localhost', '127.0.0.1'].includes(host) || (!match && !historical) || secondReference || !['GET', 'HEAD'].includes(request.method ?? '')) {
        response.writeHead(404).end(); return
      }
      const file = historical ? path.resolve('review-assets/historical', historical[1]) : path.resolve('review-assets/automotive', match![1])
      if (!existsSync(file)) { response.writeHead(404).end(); return }
      response.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      if (request.method === 'HEAD') response.end()
      else createReadStream(file).pipe(response)
    })
  }
  return { name: 'local-private-asset-review', configureServer: attach, configurePreviewServer: attach }
}

function seoAssetsPlugin(): Plugin {
  return {
    name: 'ridaos-host-aware-seo-assets',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const asset = request.url?.split('?')[0]
        if (asset !== '/robots.txt' && asset !== '/sitemap.xml') {
          next()
          return
        }

        const hostname = String(request.headers.host ?? '').split(':')[0]
        const body = asset === '/robots.txt' ? getRobotsTxtForHost(hostname) : getSitemapXmlForHost(hostname)
        response.statusCode = 200
        response.setHeader('Content-Type', asset === '/robots.txt' ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        response.end(body)
      })
    },
  }
}

function getBuildHash() {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return 'unknown'
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoAssetsPlugin(), privateReviewAssets()],
  build: { cssMinify: false },
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/review-assets/**', '**/*.local/**'] } },
  define: {
    __RIDAOS_BUILD_HASH__: JSON.stringify(getBuildHash()),
  },
})
