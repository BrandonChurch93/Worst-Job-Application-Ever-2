const root = process.argv[2]; const frames = process.argv[3].split(',').map(Number); const R = Number(process.argv[4] ?? 165); const Z = Number(process.argv[5] ?? 0)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let at = 4758
for (const f of frames) {
  st.advance((f - at) * 4); at = f
  const t = (f - 4758 + 0.0001) / 60
  st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
  c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
  const pr = (x, y, z) => { const p = new THREE.Vector3(x - 960, 540 - y, z).project(c); return [(p.x + 1) * 480, (1 - p.y) * 270] }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
  for (let a = 0; a < 360; a++) { const p = pr(293 + R * Math.cos(a * Math.PI / 180), 5316 + R * Math.sin(a * Math.PI / 180), Z); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) }
  console.log(f, 'ring x', x0.toFixed(1), x1.toFixed(1), 'y', y0.toFixed(1), y1.toFixed(1), '| top margin', y0.toFixed(1), 'foot margin', (540 - y1).toFixed(1), '| eye', cam.eye.map((v) => v.toFixed(1)).join(','), 'at', cam.target.map((v) => v.toFixed(1)).join(','))
}
await close()
