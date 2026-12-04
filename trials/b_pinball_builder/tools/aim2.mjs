import fs from 'node:fs'
import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { MOVES } = await load('/src/pages/step3/moves.ts')
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
for (const c of spec.tries) {
  let m = MOVES.find((x) => x.shot === spec.shot); if (!m) { m = { shot: spec.shot, nth: 0, tier: spec.tier }; MOVES.push(m) }
  Object.assign(m, c)
  const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const row = []
  for (const f of spec.frames) {
    const t = (f - 4758) / 60
    const fr = st.frameAt(t)
    const v = st.page.camera('film', t)
    const s = fr.list.find((x) => x.id === 'ball.clear')
    const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2)
    const e = projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2)
    const u = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w)
    row.push(`${f}:(${Math.round(q.x)},${Math.round(q.y)}) w${Math.round(2 * Math.max(Math.hypot(e.x - q.x, e.y - q.y), Math.hypot(u.x - q.x, u.y - q.y)))}`)
  }
  console.log(JSON.stringify(c), '\n  ', row.join(' '))
}
await close()
