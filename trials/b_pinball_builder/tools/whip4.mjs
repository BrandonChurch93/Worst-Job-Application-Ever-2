const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
let prev = null
const grid = []
for (let x = 0; x <= 1920; x += 120) for (let y = 3600; y <= 5700; y += 100) grid.push([x, y])
for (let f = a; f <= b; f++) {
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
  c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
  const pr = (x, y, z) => { const p = new THREE.Vector3(x - 960, 540 - y, z).project(c); return [(p.x + 1) * 480, (1 - p.y) * 270] }
  const ball = fr.list.find((s) => s.id === 'ball.clear')
  const now = { g: grid.map((p) => pr(p[0], p[1], 0)), ball: ball ? pr(ball.x, ball.y, ball.z0 ?? 0) : pr(fr.cursor.x, fr.cursor.y, Math.max(0, fr.cursor.z)) }
  if (prev) {
    let most = 0; let at = null
    now.g.forEach((p, i) => { const q = prev.g[i]; const on = (p[0] >= 0 && p[0] <= 960 && p[1] >= 0 && p[1] <= 540) || (q[0] >= 0 && q[0] <= 960 && q[1] >= 0 && q[1] <= 540); const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (on && d > most) { most = d; at = grid[i] } })
    const mid = pr(960, 4984, 0); 
    console.log(f, "ballpage", ball ? [ball.x, ball.y, ball.z0 ?? 0].map((v) => v.toFixed(4)).join(",") : "none", "cur", [fr.cursor.x, fr.cursor.y, fr.cursor.z].map((v) => v.toFixed(4)).join(","), "pic", now.ball.map((v) => v.toFixed(4)).join(","), "eye", cam.eye.map((v) => v.toFixed(4)).join(","), "at", cam.target.map((v) => v.toFixed(4)).join(","), "fov", cam.fov, "ballkeys", ball ? Object.keys(ball).join(" ") : "")
  }
  prev = now
  st.advance(4)
}
await close()
