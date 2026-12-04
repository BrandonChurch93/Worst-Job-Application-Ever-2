import { createServer } from 'vite'
const root = '/tmp/p1'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const r = (v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(r) : v
const t = L.table
for (const x of t.rails) { console.log(x.id, 'n', x.points.length, 'len', r(L.railLength(x)), JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'points').map(([k, v]) => [k, r(v)]))).slice(0, 300)); if (['launch', 'feed', 'chute.corporate', 'chute.office', 'highway', 'spiral', 'drain'].includes(x.id)) console.log('  ', JSON.stringify(r(x.points)).slice(0, 1500)) }
console.log('holds'); for (const h of t.holds) console.log(JSON.stringify(r(h)).slice(0, 300))
console.log('flippers'); for (const h of t.flippers) console.log(JSON.stringify(r(h)).slice(0, 300))
console.log('openings'); for (const h of t.openings) console.log(JSON.stringify(r(h)).slice(0, 300))
console.log(Object.keys(L).join(' '))
await server.close()
