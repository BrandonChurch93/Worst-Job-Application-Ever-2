import { logic } from '/tmp/wt-m/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage, homePose } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const D = homePose(0, 0).eye[2]
let was = null
for (let f = 4758; f <= 7086; f++) {
  for (const sub of [0, 0.25, 0.5, 0.75]) {
    const t = (f - 4758 + sub) / 60
    const fr = st.frameAt(t)
    if (f < 7018) continue
    const v = st.page.camera('film', st.pageTimeAt(t))
    const s = fr.list.find((x) => x.id === 'ball.clear')
    if (!s || !v) continue
    const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2)
    const e = projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2)
    if (sub === 0.25) console.log(f, 'ball', q.x.toFixed(1), q.y.toFixed(1), 'r', (e.x - q.x).toFixed(1), 'moved in open half', was ? Math.hypot(q.x - was.x, q.y - was.y).toFixed(2) : '-', 'eye', v.eye.map((x) => x.toFixed(0)).join(','), 'right', (v.eye[0] + 960 * v.eye[2] / D).toFixed(0), 'z', s.z0.toFixed(0))
    was = sub === 0 ? q : null
  }
}
await close()
