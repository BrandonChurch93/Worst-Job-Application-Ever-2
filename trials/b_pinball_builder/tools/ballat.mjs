const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l) }
let done = 4758
const out = {}
for (let F = F0; F <= F1; F++) {
  st.advance((F - done) * 4); done = F
  const t = (F - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const v = st.page.camera('film', st.pageTimeAt(t))
  const fwd = norm(sub(v.target, v.eye)), right = norm(cross(fwd, v.up ?? [0, 1, 0])), up = cross(right, fwd)
  const f = 270 / Math.tan((v.fov * Math.PI) / 360)
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const d = sub([b.x + (b.w ?? 0) / 2 - 960, 540 - (b.y + (b.h ?? 0) / 2), ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2], v.eye)
  const w = dot(d, fwd)
  out[F] = { x: 480 + (f * dot(d, right)) / w, y: 270 - (f * dot(d, up)) / w, r: ((b.w ?? 0) / 2) * f / w, page: [b.x + (b.w ?? 0) / 2, b.y + (b.h ?? 0) / 2, ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2, b.w], pageTime: st.pageTimeAt(t) }
}
console.log(JSON.stringify(out))
await close()
