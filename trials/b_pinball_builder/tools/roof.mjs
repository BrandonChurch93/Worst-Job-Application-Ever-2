import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const rows = {}
for (let f = 6500; f <= 7050; f++) {
  const t = (f - 4758) / 60
  const fr = st.frameAt(t)
  if (f < 6554) continue
  const v = st.page.camera('film', t)
  for (const name of ['firehouse', 'police']) {
    const m = fr.list.find((s) => s.id === 'model.street.' + name)
    if (!m) continue
    const pts = [[m.x, m.y], [m.x + m.w, m.y], [m.x + m.w, m.y + m.h], [m.x, m.y + m.h]].map(([x, y]) => projectPage(v, x, y, m.z1))
    const inside = pts.filter((p) => p.x >= 0 && p.x <= 1920 && p.y >= 0 && p.y <= 1080 && (p.w === undefined || p.w > 0)).length
    let area = 0
    for (let i = 0; i < 4; i++) area += pts[i].x * pts[(i + 1) % 4].y - pts[(i + 1) % 4].x * pts[i].y
    const wide = Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x))
    const eyeUp = v.eye[2] - m.z1
    const far = Math.hypot(v.eye[0] - (m.x + m.w / 2 - 960), v.eye[1] - (540 - m.y - m.h / 2))
    ;(rows[name] ??= []).push({ f, inside, area: Math.abs(area) / 2, wide, down: Math.atan2(eyeUp, far) * 180 / Math.PI })
  }
}
for (const name in rows) {
  const r = rows[name]
  const at = (f) => r.find((x) => x.f === f)
  console.log('ROOF ' + name + ' at 6760 ' + JSON.stringify(at(6760)) + ' at 6975 ' + JSON.stringify(at(6975)))
  const big = r.filter((x) => x.inside >= 1 && x.area > 100000 && x.down > 35)
  const runs = []; for (const x of big) { const l = runs[runs.length - 1]; if (l && x.f === l[1] + 1) l[1] = x.f; else runs.push([x.f, x.f]) }
  console.log('ROOF ' + name + ' frames with 3 or 4 roof corners in the picture and the roof over 40000 px2: ' + big.length + ' runs ' + JSON.stringify(runs) + ' largest ' + Math.round(Math.max(0, ...big.map((x) => x.area))) + ' steepest look down ' + Math.max(0, ...big.map((x) => x.down)).toFixed(0) + ' deg')
}
await close()
