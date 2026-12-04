const root = process.argv[2]
const sets = JSON.parse(process.argv[3])
const a = Number(process.argv[4] || 6703), b = Number(process.argv[5] || 6712)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { RAIL_ON } = await load('/src/pages/step3/travel.ts')
const keep = JSON.parse(JSON.stringify(RAIL_ON))
const sub = (x, y) => x.map((v, i) => v - y[i]); const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2]
const cross = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]
const unit = (x) => { const l = Math.hypot(...x) || 1; return x.map((v) => v / l) }
const basis = (v) => { const f = unit(sub(v.target, v.eye)); const r = unit(cross(f, v.up ?? [0, 1, 0])); return [r, cross(r, f), f] }
for (const set of sets) {
  Object.assign(RAIL_ON, keep, set)
  const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  st.advance((a - 2 - 4758) * 4)
  console.log('SET', JSON.stringify(set))
  let was = null
  for (let f = a - 1; f <= b; f++) {
    const out = []
    for (const s of [0, 0.49]) {
      const t = (f - 4758 + s) / 60
      const fr = st.frameAt(t)
      const v = st.page.camera('film', st.pageTimeAt(t))
      const sh = fr.list.find((x) => x.id === 'ball.clear')
      out.push({ v, sh, q: sh ? projectPage(v, sh.x + sh.w / 2, sh.y + sh.h / 2, sh.z0 + sh.w / 2) : null })
    }
    const { v, q, sh } = out[0]
    const B = basis(v)
    let turn = 0
    if (was) { const tr = dot(B[0], was[0]) + dot(B[1], was[1]) + dot(B[2], was[2]); turn = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) * 180 / Math.PI }
    was = B
    if (f < a) continue
    const e = unit(sub(v.eye, v.target))
    const sv = st.page.save(); const face = sv.s.face
    const n = unit(face.slice(0, 3))
    const m = Math.hypot(out[1].q.x - q.x, out[1].q.y - q.y)
    const az = Math.atan2(e[1], e[0]) * 180 / Math.PI
    console.log(f, 'turn', turn.toFixed(1).padStart(5), 'elev', (Math.asin(e[2]) * 180 / Math.PI).toFixed(0), 'az', az.toFixed(0).padStart(4), 'faceoff', (Math.acos(Math.min(1, dot(e, n))) * 180 / Math.PI).toFixed(0).padStart(3), 'far', Math.hypot(...sub(v.eye, v.target)).toFixed(0), `ball ${q.x.toFixed(0)},${q.y.toFixed(0)} r${(q.pxPerUnit * sh.w / 2).toFixed(0)} open ${m.toFixed(0)}`)
  }
}
await close()
