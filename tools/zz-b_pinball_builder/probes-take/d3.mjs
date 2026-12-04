import { createServer } from 'vite'
const root = '/tmp/p1'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const r = (v) => typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(r) : v
const t = L.table
console.log('TIER_Y', r(L.TIER_Y), 'floorZ', [0,1,2].map((k) => r(L.floorZ(k))), 'FLIP', JSON.stringify(L.FLIP), 'REACH', L.FLIP_REACH)
const y0 = +process.argv[2], y1 = +process.argv[3]
const inY = (y) => y >= y0 && y <= y1
for (const b of t.bumpers) if (inY(b.c[1])) console.log('bumper', b.id, r(b.c), b.r, JSON.stringify(r(Object.fromEntries(Object.entries(b).filter(([k]) => !['id','c','r'].includes(k))))))
for (const f of t.flippers) if (inY(f.pivot[1])) console.log('flipper', f.id, f.index, r(f.pivot), f.side)
for (const s of t.slings) if (inY(s.a[1])) console.log('sling', s.id, s.side, 'a', r(s.a), 'b', r(s.b), 'c', r(s.c))
for (const s of t.segs) if (inY(s.a[1]) || inY(s.b[1])) console.log('seg', s.id ?? '', r(s.a), r(s.b), JSON.stringify(r(Object.fromEntries(Object.entries(s).filter(([k]) => !['id','a','b'].includes(k))))))
for (const s of t.posts) if (inY(s.c[1])) console.log('post', s.id ?? '', r(s.c), s.r)
for (const s of t.targets) console.log('target', JSON.stringify(r(s)).slice(0, 200))
for (const s of t.openings) console.log('opening', JSON.stringify(r(s)))
for (const s of t.holds) console.log('hold', JSON.stringify(r(s)))
for (const s of t.rails) console.log('rail', s.id, s.from, s.to, 'speed', s.speed, 'out', r(s.out), 'len', r(L.railLength(s)), 'n', s.points.length, s.hidden ? 'hidden' : '', (process.argv[4] ?? '').split(',').includes(s.id) ? JSON.stringify(r(s.points)) : JSON.stringify([r(s.points[0]), r(s.points[s.points.length - 1])]))
for (const s of t.models) console.log('model', JSON.stringify(r(s)).slice(0, 260))
await server.close()
