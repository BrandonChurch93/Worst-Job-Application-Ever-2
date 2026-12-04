import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const from = +(process.argv[2] ?? 4758), to = +(process.argv[3] ?? 7277)
let was = null, run = [], runs = []
const rows = []
for (let f = from - 1; f <= to; f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  const v = st.page.camera('film', t)
  const s = fr.list.find((x) => x.id === 'ball.clear')
  const sv = st.save()
  const b = sv.page.m.balls[0]
  const q = s ? projectPage(v, s.x + s.w / 2, s.y + s.h / 2, (s.z0 ?? 0) + s.w / 2) : null
  const now = { f, mode: b ? b.mode : 'gone', x: s ? s.x : 0, y: s ? s.y : 0, z: s ? (s.z0 ?? 0) : 0, q, v, shot: sv.page.s.shot ?? '' }
  if (was) {
    const ball = Math.hypot(now.x - was.x, now.y - was.y, now.z - was.z) / 96 * 60
    const scr = q && was.q ? Math.hypot(q.x - was.q.x, q.y - was.q.y) : -1
    const cam = Math.hypot(v.eye[0] - was.v.eye[0], v.eye[1] - was.v.eye[1], v.eye[2] - was.v.eye[2]) + Math.hypot(v.target[0] - was.v.target[0], v.target[1] - was.v.target[1], v.target[2] - was.v.target[2])
    rows.push({ f, mode: now.mode, ball, scr, cam, seen: !!s })
    const still = ball < 0.05 && cam < 0.5
    if (still) run.push(f); else { if (run.length >= 12) runs.push([run[0], run[run.length - 1]]); run = [] }
  }
  was = now
}
if (run.length >= 12) runs.push([run[0], run[run.length - 1]])
if (process.argv[4] === 'rows') for (const r of rows) console.log(r.f, r.mode, 'ball', r.ball.toFixed(2), 'balls/s', 'screen', r.scr.toFixed(1), 'px/frame', 'view', r.cam.toFixed(2), 'px/frame', r.seen ? '' : 'NO BALL SHAPE')
console.log('runs of 12 frames or more with the ball under 0.05 balls a second and the view under 0.5 px a frame:', JSON.stringify(runs))
await close()
