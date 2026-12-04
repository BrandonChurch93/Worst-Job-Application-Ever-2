const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = process.argv.slice(3).map(Number)
const last = Math.max(...want)
for (let f = 4758; f <= last; f++) {
  const row = []
  for (const sub of want.includes(f) ? [0, 0.125, 0.25, 0.375, 0.49] : [0]) {
    const t = (f - 4758 + sub) / 60
    const fr = st.frameAt(t)
    if (!want.includes(f)) continue
    const v = st.page.camera('film', st.pageTimeAt(t))
    const s = fr.list.find((x) => x.id === 'ball.clear')
    const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2)
    const e = projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2)
    row.push(`${q.x.toFixed(0)},${q.y.toFixed(0)} r${Math.hypot(e.x - q.x, e.y - q.y).toFixed(0)} page ${s.x.toFixed(0)},${s.y.toFixed(0)},${s.z0.toFixed(0)}`)
  }
  if (row.length) console.log(f, row.join(' | '))
}
await close()
