const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const asks = process.argv.slice(3).map((a) => a.split(',').map(Number)).sort((a, b) => a[0] - b[0])
let at = 4758
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l) }
for (const [F, X, Y, R] of asks) {
  st.advance((F - at) * 4); at = F
  const t = (F - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const v = st.page.camera('film', st.pageTimeAt(t))
  const fwd = norm(sub(v.target, v.eye))
  const right = norm(cross(fwd, v.up ?? [0, 1, 0]))
  const up = cross(right, fwd)
  const f = 270 / Math.tan((v.fov * Math.PI) / 360)
  const proj = (px, py, z) => { const d = sub([px - 960, 540 - py, z], v.eye); const w = dot(d, fwd); return w > 1 ? [480 + (f * dot(d, right)) / w, 270 - (f * dot(d, up)) / w, w] : null }
  console.log('==', F, X, Y, R, 'shapes', fr.list.length)
  const hits = []
  for (const s of fr.list) {
    const q = []
    let behind = 0
    for (const x of [s.x, s.x + (s.w ?? 0)]) for (const y of [s.y, s.y + (s.h ?? 0)]) for (const z of [s.z0 ?? 0, s.z1 ?? s.z0 ?? 0]) { const p = proj(x, y, z); if (p) q.push(p); else behind++ }
    if (!q.length) continue
    const x0 = Math.min(...q.map((p) => p[0])), x1 = Math.max(...q.map((p) => p[0])), y0 = Math.min(...q.map((p) => p[1])), y1 = Math.max(...q.map((p) => p[1]))
    if (X >= x0 - R && X <= x1 + R && Y >= y0 - R && Y <= y1 + R) hits.push([(x1 - x0) * (y1 - y0), `${s.id} | ${s.part} | ${s.kind} | tone ${s.tone ?? ''} | film box x ${Math.round(x0)}..${Math.round(x1)} y ${Math.round(y0)}..${Math.round(y1)} | far ${Math.round(Math.min(...q.map((p) => p[2])))}..${Math.round(Math.max(...q.map((p) => p[2])))} | behind ${behind} | page x ${Math.round(s.x)} y ${Math.round(s.y)} w ${Math.round(s.w ?? 0)} h ${Math.round(s.h ?? 0)} z ${Math.round(s.z0 ?? 0)}..${Math.round(s.z1 ?? s.z0 ?? 0)}`])
  }
  hits.sort((a, b) => a[0] - b[0])
  console.log(hits.slice(0, 40).map((h) => h[1]).join('\n'))
}
await close()
