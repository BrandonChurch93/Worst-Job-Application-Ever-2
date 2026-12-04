import { createServer } from 'vite'
import path from 'node:path'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
const r = L.railOf('launch')
console.log('launch points', JSON.stringify(r.points), 'len', L.railLength(r).toFixed(3))
for (const s of [0, 31.1, 33, 35, 37, L.railLength(r)]) { const a = L.railAt(r, s); console.log('s', s.toFixed(2), a.x.toFixed(2), a.y.toFixed(2), a.z.toFixed(2)) }
const row = (n) => { const b = T.ballAt(n); return `${n} ${b.st} x ${b.x.toFixed(2)} y ${b.y.toFixed(2)} speed ${b.speed.toFixed(2)} (${(b.speed / 3.6).toFixed(2)})` }
for (const n of [14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32, 150,151,152,153, 200,206,207,208,212,216,220,224,228,230,231,232, 238,239,240,242,243,244,245,246,250,255,260,265,268,269,270,271,272,273,274,275,276,277,278,282,283,284,285,286,287,288]) console.log(row(n))
console.log('plunger track', [14,16,18,19,20,21,22,24,26,27,28,29,30].map((n) => n + ':' + T.trackAt('plunger', n).toFixed(4)).join(' '))
await server.close()
