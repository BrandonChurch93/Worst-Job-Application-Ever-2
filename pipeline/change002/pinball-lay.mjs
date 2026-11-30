import { logic } from '../../tools/lib/logic.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const t = L.table
const Y = L.TIER_Y[1]
const f = (v) => `(${(v[0]).toFixed(2)},${(v[1]-Y).toFixed(2)})`
console.log('MID', L.MID, 'Y1', Y, 'GRAVITY', L.GRAVITY, 'R', L.R)
for (const b of t.bumpers.filter(x=>x.tier===1)) console.log('bumper', b.id, f(b.c), b.r)
for (const s of t.slings.filter(x=>x.tier===1)) console.log('sling', s.id, f(s.a), f(s.b), f(s.c))
for (const s of t.targets.filter(x=>x.tier===1)) console.log('target', s.id, s.kind, s.box.map((v,i)=>i===1?(v-Y).toFixed(2):v.toFixed(2)).join(' '))
for (const s of t.segs.filter(x=>x.tier===1)) console.log('seg', s.id, s.kind, f(s.a), f(s.b))
for (const s of t.posts.filter(x=>x.tier===1)) console.log('post', s.id, f(s.c), s.r)
for (const s of t.holds.filter(x=>x.tier===1)) console.log('hold', s.id, s.kind, f(s.c), s.r)
for (const s of t.models.filter(x=>x.tier===1)) console.log('model', s.id, s.box.map((v,i)=>i===1?(v-Y).toFixed(2):v.toFixed(2)).join(' '), s.solid)
for (const s of t.flippers.filter(x=>x.tier===1)) console.log('flipper', s.id, f(s.pivot))
for (const s of (t.openings||[]).filter(x=>x.tier===1)) console.log('opening', JSON.stringify(s).slice(0,200))
await close()
