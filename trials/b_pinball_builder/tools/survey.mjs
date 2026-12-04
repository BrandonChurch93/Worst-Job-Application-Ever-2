const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { sceneOf } = await load('/src/pages/step3/clock.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
let once = true
for (let f = a; f <= b; f++) {
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const h = fr.list.find((s) => s.id === 'fx.hero')
  if (once && cam) { console.log('#camkeys', Object.keys(cam).join(',')); once = false }
  if (cam && h) {
    const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
    c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
    const w = new THREE.Vector3(h.x - 960, 540 - h.y, h.z0)
    const far = w.distanceTo(c.position)
    const p = w.clone().project(c)
    const size = 96 / (2 * far * Math.tan(cam.fov * Math.PI / 360)) * 1080
    console.log(JSON.stringify({ f, scene: +sceneOf(st.pageTimeAt(t)).toFixed(4), shot: cam.name ?? cam.id ?? '', x: +h.x.toFixed(1), y: +h.y.toFixed(1), z: +h.z0.toFixed(1), sx: +((p.x + 1) * 960).toFixed(0), sy: +((1 - p.y) * 540).toFixed(0), size: +size.toFixed(0), eye: cam.eye.map((v) => +v.toFixed(0)) }))
  } else console.log(JSON.stringify({ f, none: true }))
  st.advance(4)
}
await close()
