import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 6100; f <= +(process.argv[2] ?? 6135); f++) {
  st.seek((f - 4758) / 60)
  const sv = st.save()
  const s = sv.page.s
  const b = sv.page.m?.balls?.[0]
  const ring = s.fx ?? []
  const last = []
  for (let i = ring.length - 7; i >= Math.max(0, ring.length - 21); i -= 7) last.push(`${ring[i + 1].toFixed(3)}@${(ring[i + 2] - 10).toFixed(2)},${(ring[i + 3] - 26.5).toFixed(2)}h${ring[i + 4]}`)
  console.log(f, 't', s.t?.toFixed(3), 'run', JSON.stringify((s.runs?.[0] ?? []).map((x) => +x.toFixed(3))), 'ball', b ? `${(b.x - 10).toFixed(2)},${(b.y - 26.5).toFixed(2)}` : '', 'ring', last.join(' '))
}
await close()
