const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { BURST, shardLife } = await load('/src/table/burst.ts')
const { BALL } = await load('/src/table/layout.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
const chance = (serial, n) => { const v = Math.sin(serial * 127.1 + n * 311.7) * 43758.5453123; return v - Math.floor(v) }
const span = (r, u) => r[0] + (r[1] - r[0]) * u
const thrown = (out, up, fall, bounce, start, t) => { const land = (up + Math.sqrt(up * up + 2 * fall * start)) / fall; if (t <= land) return [out * t, Math.max(0, start + up * t - 0.5 * fall * t * t), 0]; return [out * land, 0, 1] }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l) }
let done = 4758
const out = []
for (let F = F0; F <= F1; F++) {
  st.advance((F - done) * 4); done = F
  const t = (F - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const v = st.page.camera('film', st.pageTimeAt(t))
  const fwd = norm(sub(v.target, v.eye)), right = norm(cross(fwd, v.up ?? [0, 1, 0])), up = cross(right, fwd)
  const f = 270 / Math.tan((v.fov * Math.PI) / 360)
  const proj = (q) => { const d = sub(q, v.eye); const w = dot(d, fwd); return [480 + (f * dot(d, right)) / w, 270 - (f * dot(d, up)) / w, w, Math.hypot(...d)] }
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const rec = { F, eye: v.eye, target: v.target, up: v.up ?? [0, 1, 0], fov: v.fov, hero: [b.x + (b.w ?? 0) / 2 - 960, 540 - (b.y + (b.h ?? 0) / 2), ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2], bursts: [] }
  for (const s of fr.list) {
    if (!(s.part === 'table-lights' && s.id.startsWith('fx.') && s.v && s.v.length >= 4)) continue
    if (Math.round(s.v[2]) !== BURST.loot) continue
    rec.bursts.push({ id: s.id, age: s.v[0], serial: s.v[3], at: [s.x - 960, 540 - s.y, s.z0], v: s.v })
  }
  const steel = fr.list.filter((s) => /steel/.test(s.id)).map((s) => [s.id, s.part, s.x + (s.w ?? 0) / 2 - 960, 540 - (s.y + (s.h ?? 0) / 2), s.z0 ?? 0, s.w ?? 0])
  rec.steel = steel
  out.push(rec)
}
import('node:fs').then((fs) => fs.writeFileSync('/tmp/throw-cams.json', JSON.stringify(out)))
await close()
