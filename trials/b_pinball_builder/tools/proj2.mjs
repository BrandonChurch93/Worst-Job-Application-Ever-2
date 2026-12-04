const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
const fixed = new THREE.Vector3(5.2 * 96, -(37.75 + 6.73) * 96 + 540, 0.4 * 96)
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const cam = st.page.camera('film', st.pageTimeAt((f - 4758 + 0.0001) / 60))
  const h = fr.list.find((s) => s.id === 'fx.hero')
  if (cam && h) {
    const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
    c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
    const w = new THREE.Vector3(h.x - 960, 540 - h.y, h.z0)
    const far = w.distanceTo(c.position)
    const p = w.clone().project(c)
    const q = fixed.clone().project(c)
    const behind = fixed.clone().applyMatrix4(c.matrixWorldInverse).z > 0
    console.log(JSON.stringify({ f, x: (p.x + 1) * 480, y: (1 - p.y) * 270, size: 96 / (2 * far * Math.tan(cam.fov * Math.PI / 360)) * 540, gx: (q.x + 1) * 480, gy: (1 - q.y) * 270, behind, hz: h.z0, eye: cam.eye.map((v) => Math.round(v)), tg: cam.target.map((v) => Math.round(v)) }))
  }
  st.advance(4)
}
await close()
