const root = process.argv[2]; const frames = process.argv.slice(3).map(Number)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { PAGE_H } = await load('/src/table/layout.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let at = 4758
const last = PAGE_H - 1080
const pts = { TL: [560, 255, 0], TR: [1376, 255, 0], BL: [560, 491, 0], BR: [1376, 491, 0], he: [293, 420, 0], goR: [772, 597, 0], ringL: [128, 420, 0] }
for (const f of frames) {
  st.advance((f - at) * 4); at = f
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t)) ?? fr.view
  const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
  c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
  const out = {}
  for (const [k, p] of Object.entries(pts)) { const q = new THREE.Vector3(p[0] - 960, 540 - (p[1] + last), p[2]).project(c); out[k] = [Math.round((q.x + 1) * 480), Math.round((1 - q.y) * 270)] }
  const d = Math.hypot(cam.eye[0] - cam.target[0], cam.eye[1] - cam.target[1], cam.eye[2] - cam.target[2])
  console.log(JSON.stringify({ f, near: +(3062 / d).toFixed(2), lean: +(Math.acos((cam.eye[2] - cam.target[2]) / d) * 180 / Math.PI).toFixed(1), ...out }))
}
await close()
