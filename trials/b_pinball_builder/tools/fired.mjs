import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const L = await load('/src/table/layout.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
console.log('MID', L.MID, 'TIER_Y', JSON.stringify(L.TIER_Y), 'BALL', L.BALL)
for (let f = 6486; f <= 6536; f++) {
  const fr = st.frameAt((f - 4758) / 60)
  const v = st.page.camera('film', (f - 4758) / 60)
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const m = st.save().page.m.balls[0]
  const p = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2)
  console.log(f, m.mode, m.hold ?? '', 'balls', ((b.x + b.w / 2) / 96).toFixed(2), ((b.y + b.h / 2) / 96).toFixed(2), ((b.z0 + b.w / 2) / 96).toFixed(2), 'px', Math.round(p.x), Math.round(p.y), 'wide', Math.round(p.pxPerUnit * b.w), 'depth', Math.round(p.depth))
}
await close()
