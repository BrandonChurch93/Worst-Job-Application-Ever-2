import { createServer } from 'vite'
const root = '/tmp/p1'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const r = (v) => typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(r) : v
console.log('BALL', L.BALL, 'TIER_Y', r(L.TIER_Y), 'TH', L.TH, 'FLIP', JSON.stringify(L.FLIP), 'OUTLET', JSON.stringify(r(Object.values(L.OUTLET))))
const t = L.table
console.log('keys', Object.keys(t).join(' '))
for (const k of Object.keys(t)) { const a = t[k]; if (!Array.isArray(a)) { console.log(k, JSON.stringify(a).slice(0, 300)); continue }
  console.log('==', k, a.length)
  for (const x of a) { const o = {}; for (const [kk, v] of Object.entries(x)) { if (kk === 'points') { o.n = v.length; o.p0 = r(v[0]); o.p1 = r(v[v.length - 1]) } else o[kk] = r(v) } ; if (k !== 'segments' && k !== 'lamps' && k !== 'notes') console.log(JSON.stringify(o).slice(0, 330)) } }
await server.close()
