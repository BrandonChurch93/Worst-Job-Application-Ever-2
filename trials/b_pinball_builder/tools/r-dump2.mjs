const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const a = Number(process.argv[3]), b = Number(process.argv[4]); const subs = (process.argv[5] || '0,0.25,0.49').split(',').map(Number)
for (let f = 4758; f <= b; f++) for (const sub of f >= a ? subs : [0]) {
  const t = (f - 4758 + sub) / 60
  const fr = st.frameAt(t)
  if (f < a) continue
  const v = st.page.camera('film', st.pageTimeAt(t))
  const s = fr.list.find((x) => x.id === (process.argv[6] || 'ball.clear'))
  const q = s ? projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2) : null
  const e = s ? projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2) : null
  console.log(f, sub, 'eye', v.eye.map((x) => x.toFixed(1)).join(','), 'at', v.target.map((x) => x.toFixed(1)).join(','), 'ball', q ? `${q.x.toFixed(0)},${q.y.toFixed(0)}` : '-', q ? (q.pxPerUnit * s.w / 2).toFixed(0) : "")
}
await close()
