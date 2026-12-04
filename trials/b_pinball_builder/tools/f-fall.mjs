const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const a = Number(process.argv[3]), b = Number(process.argv[4])
for (let f = 4758; f <= b; f++) {
  const out = []
  for (const sub of f >= a ? [0, 0.49] : [0]) {
    const t = (f - 4758 + sub) / 60
    const fr = st.frameAt(t)
    if (f < a) continue
    const v = st.page.camera('film', st.pageTimeAt(t))
    const s = fr.list.find((x) => x.id === 'ball.clear')
    const c = [s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2]
    const q = projectPage(v, c[0], c[1], c[2])
    const e = projectPage(v, c[0] + s.w / 2, c[1], c[2])
    out.push({ q, r: Math.hypot(e.x - q.x, e.y - q.y), c, v })
  }
  if (!out.length) continue
  const [p, q] = out
  const n = (x) => x.map((y) => y.toFixed(0)).join(',')
  console.log(f, `screen ${p.q.x.toFixed(0)},${p.q.y.toFixed(0)} r${p.r.toFixed(0)} moves ${Math.hypot(q.q.x - p.q.x, q.q.y - p.q.y).toFixed(0)} px in the open half | page ${n(p.c)} | eye ${n(p.v.eye)} target ${n(p.v.target)}`)
}
await close()
