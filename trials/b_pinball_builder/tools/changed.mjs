import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let changed = 0, big = 0, worst = [0, 0]
const hist = [0, 0, 0, 0]
for (let f = 0; f < 2520; f++) {
  let most = 0
  const P = []
  for (let h = 0; h <= 2; h++) { st.frameAt((f * 4 + h) / 240); const v = st.page.camera('film', (f * 4 + h) / 240); P.push(JSON.stringify([v.eye, v.target, v.fov, v.up ?? 0])) }
  for (let h = 0; h < 2; h++) {
    const t = (f * 4 + h + 0.5) / 240
    const fr = st.frameAt(t); const v = st.page.camera('film', t)
    const now = JSON.stringify([v.eye, v.target, v.fov, v.up ?? 0])
    if (now !== P[h + 1]) most = Math.max(most, 1)
    const mid = fr.list.find((s) => s.id === 'ball.clear')
    if (mid && now !== P[h + 1]) { const w = JSON.parse(P[h + 1]); const a = projectPage(v, mid.x, mid.y, 0), b = projectPage({ ...v, eye: w[0], target: w[1], fov: w[2] }, mid.x, mid.y, 0); const d = Math.hypot(a.x - b.x, a.y - b.y); most = Math.max(most, d); }
  }
  if (most > 0) changed++
  hist[most === 0 ? 0 : most < 1 ? 1 : most < 8 ? 2 : 3]++
  if (most > worst[0]) worst = [most, f + 4758]
}
console.log('CHANGED frames whose view inside the open shutter is no longer the step view: ' + changed + ' of 2520; same ' + hist[0] + ', under 1 px at the half step ' + hist[1] + ', 1 to 8 px ' + hist[2] + ', over 8 px ' + hist[3] + '; largest ' + worst[0].toFixed(1) + ' px on ' + worst[1])
await close()
