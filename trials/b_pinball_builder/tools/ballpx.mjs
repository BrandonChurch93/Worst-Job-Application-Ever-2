import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = {}
for (const f of process.argv.slice(2).map(Number)) {
  const fr = st.frameAt((f - 4758) / 60)
  const v = st.page.camera('film', (f - 4758) / 60)
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const p = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2)
  out[f] = [Math.round(p.x), Math.round(p.y), Math.round(p.pxPerUnit * b.w)]
}
console.log('BALLPX ' + JSON.stringify(out))
await close()
