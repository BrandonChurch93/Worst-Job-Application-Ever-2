import { logic } from '/tmp/wt-m/tools/lib/logic.mjs'
const { load, close } = await logic()
const { MOVES } = await load('/src/pages/step3/moves.ts')
const a = process.argv.slice(2).map(Number)
if (a.length === 6) MOVES.push({ shot: 'table-lobby', nth: 0, tier: 0, eye: [0.35, 9.2, 1.3], at: [-0.55, 5.02, 0.36], from: { eye: [a[0], a[1], a[2]], at: [a[3], a[4], a[5]] } })
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 4758; f <= 5707; f++) {
  for (const sub of [0, 0.25, 0.5, 0.75]) {
    const t = (f - 4758 + sub) / 60
    const fr = st.frameAt(t)
    if (f < 5687 || sub !== 0.25) continue
    const v = st.page.camera('film', t)
    const s = fr.list.find((x) => x.id === 'ball.clear')
    const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2)
    const u = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w)
    const e = projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2)
    console.log(f, Math.round(q.x), Math.round(q.y), Math.round(Math.max(Math.hypot(e.x - q.x, e.y - q.y), Math.hypot(u.x - q.x, u.y - q.y))), 'eye', v.eye.map((x) => Math.round(x)).join(','))
  }
}
await close()
