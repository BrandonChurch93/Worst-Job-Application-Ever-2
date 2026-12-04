const { logic } = await import('/tmp/s-slow/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, sourceFrame } = await load('/src/config.ts')
const { setFilmFrame } = await load('/src/boss/film/cues.ts')
const { basis } = await load('/src/stage/camera.ts')
const L = await load('/src/table/layout.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
console.log('BALL', L.BALL, 'PAGE_H', L.PAGE_H, 'TIER_Y', L.TIER_Y, 'floorZ', [0, 1, 2].map((k) => L.floorZ(k) * L.BALL), 'APRON_Y', L.APRON_Y)
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let once = true
for (const [p, off] of [[3960,199],[3978,199],[4024,199]]) {
  const src = sourceFrame(p, true)
  setFilmFrame(src)
  const fr = st.frameAt((p + off) / 60 - start)
  if (once) { console.log('keys', Object.keys(fr), 'stage keys', Object.keys(st).slice(0, 40)); once = false }
  const ts = (src - 4758) / 60
  const v = st.page.camera('film', ts); console.log('time', fr.time, 'scroll', fr.scroll, 'pageview', JSON.stringify(v))
  const b = basis(v)
  const th = Math.tan(v.fov * Math.PI / 360)
  const rays = {}
  for (const [name, sx, sy] of [['upper left', -1, 1], ['upper right', 1, 1], ['top middle', 0, 1], ['centre', 0, 0], ['lower left', -1, -1], ['lower right', 1, -1]]) {
    const d = [0, 1, 2].map((i) => b.forward[i] + b.right[i] * sx * th * 16 / 9 + b.up[i] * sy * th)
    const hits = {}
    for (const [pl, z] of [['z0', 0], ['f0', L.floorZ(0) * L.BALL], ['f1', L.floorZ(1) * L.BALL], ['f2', L.floorZ(2) * L.BALL]]) {
      const k = (z - v.eye[2]) / d[2]
      hits[pl] = k > 0 ? [+((v.eye[0] + k * d[0] + 960) / L.BALL).toFixed(1), +((540 - (v.eye[1] + k * d[1])) / L.BALL).toFixed(1)] : 'never (ray rises)'
    }
    rays[name] = { dz: +d[2].toFixed(3), hits }
  }
  const fx = fr.list.filter((s) => s.id.startsWith('fx.') || s.id.startsWith('show.') || s.id === 'ball.clear' || /paper|loot|coin|shard|sheet|glass|burst|chip/.test(s.id)).map((s) => ({ id: s.id, x: +(s.x / L.BALL).toFixed(2), y: +(s.y / L.BALL).toFixed(2), v: s.v, kind: s.kind }))
  console.log(JSON.stringify({ p, off, src, sceneSecond: +ts.toFixed(3), eyeBalls: [(v.eye[0] + 960) / L.BALL, (540 - v.eye[1]) / L.BALL, v.eye[2] / L.BALL].map((n) => +n.toFixed(2)), targetBalls: [(v.target[0] + 960) / L.BALL, (540 - v.target[1]) / L.BALL, v.target[2] / L.BALL].map((n) => +n.toFixed(2)), fov: v.fov, rays, fx }))
}
await close()
