import { createServer } from 'vite'
import path from 'node:path'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const t = L.table
const f = (v) => JSON.stringify(v, (k, x) => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x)
console.log('TIER_Y', f(L.TIER_Y), 'keys', Object.keys(t).join(' '))
for (const k of ['segs', 'posts', 'models', 'bumpers', 'targets', 'slings', 'flippers', 'holds', 'openings', 'lamps', 'plates']) for (const x of t[k] ?? []) if (x.tier === 2 || (x.id ?? '').startsWith('street') ) console.log(k, f(x).slice(0, 330))
for (const r of t.rails) if (['highway', 'spiral'].includes(r.id)) console.log('rail', r.id, r.points.length, f(r.points.slice(0, 9)), f(r.points.slice(-4)), r.speed, f(r.out), r.from, r.to)
await server.close()
