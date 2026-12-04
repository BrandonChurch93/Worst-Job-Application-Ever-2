const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const a = Number(process.argv[3]), b = Number(process.argv[4])
const sub = (x, y) => x.map((v, i) => v - y[i]); const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2]
const cross = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]
const unit = (x) => { const l = Math.hypot(...x) || 1; return x.map((v) => v / l) }
const basis = (v) => { const f = unit(sub(v.target, v.eye)); const r = unit(cross(f, v.up ?? [0, 1, 0])); return [r, cross(r, f), f] }
let was = null, wasMid = null
for (let f = 4758; f <= b; f++) {
  const out = []
  for (const s of [0, 0.49]) {
    const t = (f - 4758 + s) / 60
    const fr = st.frameAt(t)
    if (f < a) break
    const v = st.page.camera('film', st.pageTimeAt(t))
    const sh = fr.list.find((x) => x.id === 'ball.clear')
    const q = sh ? projectPage(v, sh.x + sh.w / 2, sh.y + sh.h / 2, sh.z0 + sh.w / 2) : null
    out.push({ v, q, sh })
  }
  if (f < a) continue
  const { v, q, sh } = out[0]
  const B = basis(v)
  let turn = 0
  if (was) { const tr = dot(B[0], was[0]) + dot(B[1], was[1]) + dot(B[2], was[2]); turn = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) * 180 / Math.PI }
  was = B
  const st2 = st.page.save()
  const face = st2.face ?? (st2.s && st2.s.face)
  let elev = '', seenFace = ''
  if (q) {
    const c = [sh.x + sh.w / 2, sh.y + sh.h / 2, sh.z0 + sh.w / 2]
    const m = Math.hypot(out[1].q.x - q.x, out[1].q.y - q.y)
    elev = `ball ${q.x.toFixed(0)},${q.y.toFixed(0)} r${(q.pxPerUnit * sh.w / 2).toFixed(0)} open ${m.toFixed(0)}px`
  }
  console.log(f, 'turn', turn.toFixed(1), 'eye', v.eye.map((x) => x.toFixed(0)).join(','), 'at', v.target.map((x) => x.toFixed(0)).join(','), 'up', (v.up ?? [0, 1, 0]).map((x) => x.toFixed(2)).join(','), elev, face ? 'face ' + face.map((x) => x.toFixed(2)).join(',') : '')
}
await close()
