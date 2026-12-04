const root = process.argv[2]; const f = Number(process.argv[3]); const s0 = Number(process.argv[4] ?? 0.125), s1 = Number(process.argv[5] ?? 0.375)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((f - 1 - 4758) * 4)
const a = st.frameAt((f - 4758 + s0) / 60)
const A = new Map(a.list.map((s) => [s.id, JSON.parse(JSON.stringify(s))]))
const b = st.frameAt((f - 4758 + s1) / 60)
for (const s of b.list) {
  const p = A.get(s.id); if (!p) { console.log('new', s.id); continue }
  const d = Math.hypot(s.x - p.x, s.y - p.y, (s.z0 ?? 0) - (p.z0 ?? 0))
  const dv = (s.v ?? []).map((n, i) => +(n - (p.v?.[i] ?? 0)).toFixed(3))
  if (d > 0.5 || dv.some((n) => Math.abs(n) > 0.02)) console.log(s.id, s.part, 'moved', d.toFixed(1), 'x', s.x.toFixed(0), 'y', s.y.toFixed(0), 'z0', p.z0?.toFixed?.(1), '->', s.z0?.toFixed?.(1), 'dv', JSON.stringify(dv).slice(0, 120))
}
await close()
