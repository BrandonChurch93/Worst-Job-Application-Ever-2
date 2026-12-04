const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4]); const ids = process.argv[5]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
let page0 = null
for (let f = a; f <= b; f++) {
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
  c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
  const pr = (x, y, z) => { const p = new THREE.Vector3(x - 960, 540 - y, z).project(c); return [+((p.x + 1) * 480).toFixed(1), +((1 - p.y) * 270).toFixed(1)] }
  if (ids) { console.log(f, fr.list.filter((s) => new RegExp(ids).test(s.id)).map((s) => s.id + ':' + [s.x, s.y, s.w, s.h, s.z0, s.z1, s.opacity ?? ''].map((v) => typeof v === 'number' ? +v.toFixed(1) : v).join(',')).join(' | ').slice(0, 900)) }
  else {
    const balls = fr.list.filter((s) => /^ball/.test(s.id) || s.id === 'fx.hero')
    const cu = fr.cursor
    console.log(JSON.stringify({ f, cur: pr(cu.x, cu.y, Math.max(0, cu.z ?? 0)), curRaw: [+cu.x.toFixed(1), +cu.y.toFixed(1), cu.z], pageA: pr(960, 4984, 0), pageB: pr(300, 4700, 0), balls: balls.map((s) => [s.id, ...pr(s.x, s.y, (s.z0 ?? 0)), +(s.z0 ?? 0).toFixed(0)]), fov: cam.fov }))
  }
  st.advance(4)
}
await close()
