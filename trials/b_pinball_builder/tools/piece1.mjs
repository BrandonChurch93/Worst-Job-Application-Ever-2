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
for (let F = F0; F <= F1; F++) {
  st.advance((F - done) * 4); done = F
  const t = (F - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const v = st.page.camera('film', st.pageTimeAt(t))
  const fwd = norm(sub(v.target, v.eye)), right = norm(cross(fwd, v.up ?? [0, 1, 0])), up = cross(right, fwd)
  const f = 270 / Math.tan((v.fov * Math.PI) / 360)
  const proj = (q) => { const d = sub(q, v.eye); const w = dot(d, fwd); return [480 + (f * dot(d, right)) / w, 270 - (f * dot(d, up)) / w, w, Math.hypot(...d)] }
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const bp = proj([b.x + (b.w ?? 0) / 2 - 960, 540 - (b.y + (b.h ?? 0) / 2), ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2])
  console.log(`F ${F} BALL ${BALL} hero at ${bp[0].toFixed(0)},${bp[1].toFixed(0)} deep ${bp[2].toFixed(0)} = ${(bp[2] / BALL).toFixed(1)} balls, a ball there ${(BALL * f / bp[2]).toFixed(0)} px`)
  for (const s of fr.list) {
    if (!(s.part === 'table-lights' && s.id.startsWith('fx.') && s.v && s.v.length >= 4)) continue
    if (Math.round(s.v[2]) !== BURST.loot || s.v[0] >= BURST.seconds) continue
    const age = s.v[0], serial = s.v[3]
    for (let i = 0; i < BURST.pieces; i++) {
      const life = shardLife(chance(serial, i + 960))
      if (age >= life) continue
      const fade = Math.min(1, (life - age) / BURST.fade)
      const to = 6.283185307179586 * chance(serial, i + 720)
      const q = thrown(span(BURST.pieceOut, chance(serial, i + 760)), span(BURST.pieceUp, chance(serial, i + 800)), BURST.fall, 0, BURST.from, age)
      const k = span(BURST.pieceSize, chance(serial, i + 840)) * fade
      const place = [s.x - 960 + Math.cos(to) * q[0] * BALL, 540 - s.y + Math.sin(to) * q[0] * BALL, s.z0 + (q[1] + BURST.pieceLift) * BALL]
      const p = proj(place)
      const wide = 0.6 * BALL * k
      console.log(`  ${s.id} age ${(age * 60).toFixed(1)}f piece ${i} share ${k.toFixed(2)} long ${wide.toFixed(1)} page px = ${(wide / BALL).toFixed(2)} balls; at ${p[0].toFixed(0)},${p[1].toFixed(0)} deep ${p[2].toFixed(0)} = ${(p[2] / BALL).toFixed(2)} balls; on film ${p[2] > 1 ? (wide * f / p[2]).toFixed(0) : 'behind'} px`)
    }
  }
}
await close()
