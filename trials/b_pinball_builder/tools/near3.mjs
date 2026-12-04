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
  if (cam) { const c0 = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000); c0.position.set(...cam.eye); c0.up.set(...(cam.up ?? [0, 1, 0])); c0.lookAt(...cam.target); c0.updateMatrixWorld(); c0.updateProjectionMatrix(); console.log("hero", h.x, h.y, h.z0, JSON.stringify(h).slice(0,300)); for (const s of fr.list) { if (s.x === undefined) continue; const p = new THREE.Vector3(s.x - 960, 540 - s.y, s.z0 ?? 0).project(c0); const X = (p.x + 1) * 960, Y = (1 - p.y) * 540; const q = new THREE.Vector3(s.x - 960, 540 - s.y, -576 - (s.z0 ?? 0)).project(c0); if (/garage|lamp/.test(s.id) && s.x > 1250 && s.x < 1650 && s.y > 3950 && s.y < 4350) console.log(s.id, X.toFixed(0), Y.toFixed(0), s.x.toFixed(0), s.y.toFixed(0), s.z0, s.kind ?? "", "mirror", ((q.x + 1) * 960).toFixed(0), ((1 - q.y) * 540).toFixed(0), JSON.stringify(s.v ?? null).slice(0,80)) } }
  if ((f - a) % every === 0 && cam && h) {
    const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
    c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
    const w = new THREE.Vector3(h.x - 960, 540 - h.y, h.z0)
    const far = w.distanceTo(c.position)
    const p = w.clone().project(c)
    const size = 96 / (2 * far * Math.tan(cam.fov * Math.PI / 360)) * 1080
    console.log(f, 'ball at', ((p.x + 1) * 960).toFixed(0), ((1 - p.y) * 540).toFixed(0), 'across px', size.toFixed(0), 'far', far.toFixed(0), 'eye', cam.eye.map((v) => v.toFixed(0)).join(' '), 'target', cam.target.map((v) => v.toFixed(0)).join(' '), 'fov', cam.fov, 'focus', cam.focus?.toFixed?.(0), 'ap', cam.aperture, 'up', JSON.stringify(cam.up ?? null))
  }
  st.advance(4)
}
await close()
