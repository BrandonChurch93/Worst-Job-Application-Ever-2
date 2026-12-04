// The Street's things as the table's code holds them (board 2), in balls from the Street's own top edge.
import { logic } from '../lib/logic.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const t = L.table
const Y = L.TIER_Y[2]
const f = (v) => `(${v[0].toFixed(2)},${(v[1] - Y).toFixed(2)})`
const box = (b) => b.map((v, i) => (i === 1 ? v - Y : v).toFixed(2)).join(' ')
console.log('Y2', Y, 'GRAVITY', L.GRAVITY, 'FLIP', JSON.stringify(L.FLIP), 'REACH', L.FLIP_REACH)
for (const b of t.bumpers.filter((x) => x.tier === 2)) console.log('bumper', b.id, f(b.c), b.r)
for (const s of t.slings.filter((x) => x.tier === 2)) console.log('sling', s.id, s.side, f(s.a), f(s.b), f(s.c))
for (const s of t.targets.filter((x) => x.tier === 2)) console.log('target', s.id, s.kind, box(s.box), 'n', s.n.join(','), 'index', s.index)
for (const s of t.segs.filter((x) => x.tier === 2)) console.log('seg', s.id, s.kind, f(s.a), f(s.b))
for (const s of t.posts.filter((x) => x.tier === 2)) console.log('post', s.id, f(s.c), s.r, s.lamp ? 'lamp' : '')
for (const s of t.holds.filter((x) => x.tier === 2)) console.log('hold', s.id, s.kind, f(s.c), s.r)
for (const s of t.models.filter((x) => x.tier === 2)) console.log('model', s.id, box(s.box), 'solid', s.solid, 'solids', JSON.stringify(L.solids(s).map((q) => box(q))))
for (const s of t.flippers.filter((x) => x.tier === 2)) console.log('flipper', s.id, s.side, f(s.pivot), 'index', s.index)
for (const s of t.openings.filter((x) => x.tier === 2)) console.log('opening', s.id, f(s.a), f(s.b))
for (const s of t.inserts.filter((x) => x.tier === 2)) console.log('insert', s.id, f(s.c), s.r)
for (const s of t.lamps.filter((x) => x.tier === 2)) console.log('lamp', s.id, f(s.c), s.group)
for (const s of t.rails) console.log('rail', s.id, s.from, s.to, s.points.length)
await close()
