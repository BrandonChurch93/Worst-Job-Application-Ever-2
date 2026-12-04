import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { STORM } = await load('/src/pages/step3/storm.ts')
for (const set of JSON.parse(process.argv[2])) {
  Object.assign(STORM, set)
  let cutN = 0
  const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const row = []
  for (let f = 6121; f <= 6180; f++) {
    const at = (t) => { const fr = st.frameAt(t); const v = st.page.camera('film', t); const c = fr.list.find((s) => s.id === 'bumper.office.bumper.3'); const b = fr.list.find((s) => s.id === 'ball.clear'); const p = projectPage(v, 960, 3034, c.z0); const q = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2); return [p.x, p.y, q.x, q.y, q.pxPerUnit * b.w / 2] }
    const a = at((f - 4758) / 60), b = at((f - 4758 + 0.5) / 60)
    if (a[2] - a[4] < 0 || a[2] + a[4] > 1920 || a[3] - a[4] < 0 || a[3] + a[4] > 1080) cutN++
    row.push([f, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])), Math.round(Math.hypot(b[2] - a[2], b[3] - a[3]))])
  }
  const cup = row.map((r) => r[1]).sort((x, y) => x - y), ball = row.map((r) => r[2]).sort((x, y) => x - y)
  console.log('SET ' + JSON.stringify(set) + ' cup foot px in the open half frame: median ' + cup[30] + ' largest ' + cup[59] + ' | ball: median ' + ball[30] + ' largest ' + ball[59] + ' | frames with the ball cut: ' + cutN + ' | 6172 cup ' + row.find((r) => r[0] === 6172)[1] + ' ball ' + row.find((r) => r[0] === 6172)[2])
}
await close()
