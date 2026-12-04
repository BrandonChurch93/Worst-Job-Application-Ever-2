import { model } from './model.mjs'
const M = await model()
const L = M.L
const t = L.table
console.log('keys', Object.keys(t))
const near = (o) => JSON.stringify(o)
for (const k of Object.keys(t)) { const v = t[k]; if (!Array.isArray(v)) continue; for (const o of v) { const s = JSON.stringify(o); if (/street|highway|spiral/.test(o.id ?? '')) console.log(k, s.slice(0, 330)) } }
console.log('TIER_Y', L.TIER_Y, 'HIGHWAY_TOP', L.HIGHWAY_TOP)
console.log('highway rail', JSON.stringify(L.railOf('highway').points))
for (const r of M.rods.filter((r) => /lead|leg 0|leg 1 /.test(r.name) || (/wire/.test(r.name) && Math.max(r.a[0], r.b[0]) < 7.3))) console.log(r.name, r.a.map((v) => v.toFixed(3)).join(' '), '|', r.b.map((v) => v.toFixed(3)).join(' '), 'r', r.r.toFixed(3))
