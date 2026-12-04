import { createServer } from 'vite'
const root = '/tmp/p1'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
console.log([509, 510, 511, 520, 530, 531, 532, 533, 534].map((n) => n + ': ' + (T.ballAt(n).speed / T.take.full * 10).toFixed(3)).join(' | '))
const s = (n) => T.steelAt('steel', n)
console.log('steel on 489', s(489), 'on 490', s(490))
await server.close()
