import { logic } from '/tmp/wt-m/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const A = +process.argv[2], B = +process.argv[3]
for (let f = 4758; f <= B; f++) for (const sub of [0, 0.25, 0.5, 0.75]) {
  const t = (f - 4758 + sub) / 60
  const fr = st.frameAt(t)
  if (f < A) continue
  const v = st.page.camera('film', t)
  const s = fr.list.find((x) => x.id === 'ball.clear')
  if (sub !== 0) continue
  const c = s ? [s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2] : null
  const sv = st.save().page.s
  const m = sv.m?.balls?.[0] ?? {}
  console.log(f, 'scroll', (-v.eye[1]).toFixed(1), 'floor', v.target[2].toFixed(1), 'eyeZ', v.eye[2].toFixed(0), 'ballPage', c ? c.map((n) => +n.toFixed(1)).join(',') : '-', 'screenY', c ? (c[1] + v.eye[1] + 540).toFixed(0) : '-', 'mode', m.mode, m.rail ?? m.hold ?? '', 's', m.s?.toFixed?.(2), 'state.scroll', sv.scroll.toFixed(1), 'ids', fr.list.filter((x) => /^ball/.test(x.id)).map((x) => x.id).join(' '))
}
await close()
