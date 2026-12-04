const root = process.argv[2]; const frames = process.argv[3].split(',').map(Number)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let at = 0
for (const f of frames) {
  const n = (f - 4758) * 4
  st.advance(n - at); at = n
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const pick = (id) => { const s = fr.list.find((q) => q.id === id); return s ? { z0: s.z0, z1: s.z1, x: s.x, y: s.y } : null }
  const cam = st.page.camera('film', st.pageTimeAt(t))
  console.log(JSON.stringify({ f, result: pick('result'), title: pick('result-title'), cap: pick('go-cap'), cur: pick('cursor') ?? fr.list.filter((q) => /cursor|pointer/.test(String(q.id))).map((q) => [q.id, q.x, q.y, q.z0, q.z1]).slice(0, 3), cam: cam ? { eye: cam.eye, target: cam.target, fov: cam.fov, up: cam.up } : null }))
}
await close()
