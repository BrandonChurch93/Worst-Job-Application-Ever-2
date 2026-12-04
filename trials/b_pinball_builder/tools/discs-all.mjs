import fs from 'node:fs'
import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = new Set(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))
const last = Math.max(...want)
const out = {}
for (let f = 4758; f <= last; f++) {
  for (const sub of [0, 0.25, 0.5, 0.75]) {
    const t = (f - 4758 + sub) / 60
    const fr = st.frameAt(t)
    if (!want.has(f)) continue
    const v = st.page.camera('film', t)
    for (const s of fr.list.filter((x) => x.id.startsWith('ball.') && x.kind === 'ball')) {
    if (!v) continue
    const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2)
    const e = projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2)
    const u = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w)
    if (sub === 0.25) (out[f] ??= {})[s.id] = [Math.round(q.x), Math.round(q.y), Math.round(Math.max(Math.hypot(e.x - q.x, e.y - q.y), Math.hypot(u.x - q.x, u.y - q.y))), Math.round(Math.hypot(v.eye[0] - (s.x + s.w / 2 - 960), v.eye[1] - (540 - s.y - s.h / 2), v.eye[2] - (s.z0 + s.w / 2)))] }
  }
}
fs.writeFileSync(process.argv[3], JSON.stringify(out))
console.log('frames', Object.keys(out).length)
await close()
