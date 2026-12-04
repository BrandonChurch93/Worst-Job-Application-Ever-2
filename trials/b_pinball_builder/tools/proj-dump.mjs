const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4]); const every = Number(process.argv[5] ?? 1)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  if (f === a) console.log(Object.keys(fr).join(','), '')
  const cam = st.page.camera('film', st.pageTimeAt((f - 4758 + 0.0001) / 60))
  const h = fr.list.find((s) => s.id === 'fx.hero')
  if ((f - a) % every === 0 && cam && h) {
    const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
    c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
    const w = new THREE.Vector3(h.x - 960, 540 - h.y, h.z0)
    const far = w.distanceTo(c.position)
    const p = w.clone().project(c)
    const size = 96 / (2 * far * Math.tan(cam.fov * Math.PI / 360)) * 1080
    console.log(JSON.stringify({ f, w: [w.x, w.y, w.z], eye: cam.eye, target: cam.target }))
  }
  st.advance(4)
}
await close()
