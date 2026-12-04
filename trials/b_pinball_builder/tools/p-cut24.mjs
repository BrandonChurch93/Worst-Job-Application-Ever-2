const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const cfg = await load('/src/config.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const fps = cfg.config.film.fps, N = cfg.config.tiers.final.samplesPerFrame, open = cfg.config.film.shutterDegrees / 360
const secs = cfg.config.film.units.find((u) => u.id === 'pinball').seconds
let prev = null
const jumps = []
const t0 = Date.now()
for (let f = 0; f < Math.floor(secs * fps); f++) for (let k = 0; k < N; k++) {
  const t = (f + ((k + 0.5) / N) * open) / fps
  st.frameAt(t)
  const v = st.page.camera('film', st.pageTimeAt(t))
  if (!v) { prev = null; continue }
  if (prev) jumps.push({ f: 4758 + f, k, d: Math.hypot(v.eye[0] - prev.eye[0], v.eye[1] - prev.eye[1], v.eye[2] - prev.eye[2]) + Math.hypot(v.target[0] - prev.target[0], v.target[1] - prev.target[1], v.target[2] - prev.target[2]) })
  prev = v
}
jumps.sort((a, b) => b.d - a.d)
console.log('seconds', ((Date.now() - t0) / 1000).toFixed(0), 'samples', jumps.length)
for (const j of jumps.slice(0, 34)) console.log(j.f, j.k === 0 ? 'closed half (sample 0 against the frame before)' : 'OPEN half, sample ' + j.k, j.d.toFixed(1))
await close()
