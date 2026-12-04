const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F = +process.argv[3], X = +process.argv[4], Y = +process.argv[5], R = +process.argv[6]
st.advance((F - 4758) * 4)
const t = (F - 4758 + 0.0001) / 60
const fr = st.frameAt(t)
const v = st.page.camera('film', st.pageTimeAt(t))
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l) }
const fwd = norm(sub(v.target, v.eye))
const right = norm(cross(fwd, v.up ?? [0, 1, 0]))
const up = cross(right, fwd)
const f = 270 / Math.tan((v.fov * Math.PI) / 360)
const proj = (px, py, z) => { const d = sub([px - 960, 540 - py, z], v.eye); const w = dot(d, fwd); return w > 1 ? [480 + (f * dot(d, right)) / w, 270 - (f * dot(d, up)) / w, w] : null }
console.log('lens', JSON.stringify(v).slice(0, 300))
const b = fr.list.find((s) => s.id === 'ball.clear')
console.log('ball', proj(b.x + (b.w ?? 0) / 2, b.y + (b.h ?? 0) / 2, ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2), b.x, b.y, b.w, b.h)
const near = []
for (const s of fr.list) {
  const cx = s.x + (s.w ?? 0) / 2, cy = s.y + (s.h ?? 0) / 2
  for (const z of [s.z0 ?? 0, s.z1 ?? s.z0 ?? 0]) {
    const p = proj(cx, cy, z)
    if (p && Math.hypot(p[0] - X, p[1] - Y) < R) near.push(`${s.id} ${s.part} ${s.kind} at ${Math.round(p[0])},${Math.round(p[1])} size ${Math.round(((s.w ?? 0) * f) / p[2])}x${Math.round(((s.h ?? 0) * f) / p[2])}px z${Math.round(z)} far ${Math.round(p[2])}`)
  }
}
console.log(near.join('\n'))
await close()
