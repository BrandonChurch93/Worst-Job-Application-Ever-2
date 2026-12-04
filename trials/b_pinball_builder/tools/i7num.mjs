const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { tipped } = await load('/src/pages/step3/spent.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((7601 - 4758) * 4)
const cams = {}
let items = null
for (let f = 7601; f <= 7690; f++) {
  const t = (f - 4758 + 0.0001) / 60
  const cam = st.page.camera('film', st.pageTimeAt(t))
  cams[f] = { eye: cam.eye, target: cam.target, fov: cam.fov, up: cam.up ?? [0, 1, 0] }
  if (f === 7690) { const fr = st.frameAt(t); items = fr.list.filter((q) => /^result|^go/.test(String(q.id))).map((q) => ({ id: q.id, x: q.x, y: q.y, w: q.w, h: q.h, z0: q.z0, z1: q.z1, keys: Object.keys(q).join(',') })) }
  st.advance(4)
}
console.log(JSON.stringify({ cams, items }))
await close()
