import fs from 'node:fs'
import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = []
for (let f = 0; f < 2520; f++) {
  const row = []
  st.frameAt(f / 60)
  for (let k = 0; k < 8; k++) {
    const t = (f + 0.5 * (k + 0.5) / 8) / 60
    const fr = st.frameAt(t); const v = st.page.camera('film', t)
    const p = projectPage(v, v.target[0], v.target[1], 0)
    const q = projectPage(v, 960, 3034, 0)
    row.push([JSON.stringify([v.eye, v.target, v.fov, v.up ?? 0, v.focus ?? 0, v.aperture ?? 0]), q.x, q.y])
  }
  out.push(row)
}
fs.writeFileSync(process.argv[2], JSON.stringify(out))
await close()
console.log('DUMPED')
