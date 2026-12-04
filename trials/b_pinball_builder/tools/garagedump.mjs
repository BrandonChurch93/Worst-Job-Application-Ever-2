import fs from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { zone } = await load('/src/table/real/zone.ts')
const { buckets } = await load('/src/table/real/models/street/geo.ts')
const G = await load('/src/table/real/models/street/garage.ts')
const L = await load('/src/table/layout.ts')
const z = zone('street')
const b = buckets()
G.garage(b, z)
const out = { zone: z, BALL: L.BALL, lamps: G.garageLamps(z), tube: G.tube(z), flippers: L.table.flippers, FLIP: L.FLIP, SPIRAL: L.SPIRAL, geo: {} }
for (const k of ['paint', 'metal', 'glow', 'glass']) {
  const g = b[k].done()
  const p = g.getAttribute('position'); const c = g.getAttribute('color'); const i = g.getIndex()
  out.geo[k] = { pos: Array.from(p.array).map((v) => Math.round(v * 100) / 100), idx: i ? Array.from(i.array) : null, col: c ? Array.from(c.array).map((v) => Math.round(v * 1000) / 1000) : null, attrs: Object.keys(g.attributes) }
}
out.models = L.table.models.filter((m) => m.tier === z.tier).map((m) => ({ id: m.id, ...m }))
fs.writeFileSync('/tmp/garage-geo.json', JSON.stringify(out))
console.log('DUMPED', Object.entries(out.geo).map(([k, v]) => [k, v.pos.length / 3, v.idx ? v.idx.length / 3 : 0]).join(' | '))
await close()
