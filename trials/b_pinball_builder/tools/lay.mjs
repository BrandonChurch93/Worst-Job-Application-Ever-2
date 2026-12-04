import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const t = L.table
const r = (v) => Math.round(v * 100) / 100
console.log('W', L.W, 'MID', L.MID, 'TIER_Y', L.TIER_Y, 'APRON_Y', L.APRON_Y, 'keys', Object.keys(t).join(','))
for (const k of [1, 2]) {
  const y0 = L.TIER_Y[k]
  const rel = (c) => `[${r(c[0] - L.MID)}, ${r(c[1] - y0)}]`
  console.log('--- tier', k)
  for (const b of t.bumpers.filter((m) => m.tier === k)) console.log('bumper', b.id, rel(b.c), 'r', b.r)
  for (const s of t.slings) if (s.a[1] >= y0 && s.a[1] < y0 + 11.25) console.log('sling', s.id, rel(s.a), rel(s.b), rel(s.c))
  for (const s of t.targets) if (s.tier === k || JSON.stringify(s).includes(k === 1 ? "office" : "street")) console.log("target", JSON.stringify(s).slice(0, 200))
  for (const s of t.posts) if (s.c[1] >= y0 && s.c[1] < y0 + 11.25) console.log('post', s.id ?? '', rel(s.c), s.r)
  for (const h of t.holds ?? []) if (h.tier === k) console.log('hold', h.id, h.kind, rel(h.c), h.mouth ? rel(h.mouth) : '')
  for (const m of t.models) if (m.tier === k || (m.y !== undefined && L.tierAt(m.y) === k)) console.log('model', m.id, JSON.stringify(m).slice(0, 200))
  for (const s of t.segs) if ((s.a[1] + s.b[1]) / 2 >= y0 && (s.a[1] + s.b[1]) / 2 < y0 + 11.25) console.log('seg', s.kind, s.id ?? '', rel(s.a), rel(s.b))
  for (const f of t.flippers) console.log('flipper', f.side, rel(f.pivot))
}
for (const rl of t.rails ?? []) console.log('rail', rl.id, JSON.stringify(rl).slice(0, 260))
await close()
