import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { STORM } = await load('/src/pages/step3/storm.ts')
for (const set of JSON.parse(process.argv[2])) {
  Object.assign(STORM, set)
  const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  let out = 0, worst = 0, row = [], was = null, steps = [], turns = 0, wasD = 0
  for (let f = 6120; f <= 6180; f++) {
    const b = st.frameAt((f - 4758) / 60).list.find((s) => s.id === 'ball.clear')
    const v = st.page.camera('film', (f - 4758) / 60)
    const p = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2)
    const r = p.pxPerUnit * b.w / 2
    const c = projectPage(v, 960, 3800, -3)
    if (was !== null) { const d = c.x - was; steps.push(Math.round(d)); if (d * wasD < 0 && Math.abs(d) > 8 && Math.abs(wasD) > 8) turns++; wasD = d }
    was = c.x
    const ox = Math.max(0, r - p.x, p.x + r - 1920), oy = Math.max(0, r - p.y, p.y + r - 1080)
    if (ox > 0 || oy > 0) { out++; row.push(f + ':' + Math.round(ox) + (oy > 0 ? '/' + Math.round(oy) : '')) }
    worst = Math.max(worst, ox, oy)
  }
  console.log('SET ' + JSON.stringify(set) + ' frames cut ' + out + ' worst ' + Math.round(worst) + ' px | ' + row.join(' ') + ' | lens turns ' + turns + ' largest step ' + Math.max(...steps.map(Math.abs)) + ' | ' + steps.join(' '))
}
await close()
