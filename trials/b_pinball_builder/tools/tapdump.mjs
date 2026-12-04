import fs from 'node:fs'
const root = process.argv[2]; const tapOn = process.argv[3] === 'tap'; const out = process.argv[4]; const A = Number(process.argv[5] ?? 4758); const B = Number(process.argv[6] ?? 7277)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const THREE = await import(root + '/node_modules/three/build/three.module.js')
const w = fs.createWriteStream(out)
let st = null
let seen = 0
if (tapOn) {
  const ph = await load('/src/table/physics.ts')
  ph.TAP.on = (t, names) => {
    seen++
    const nm = (h) => names.get(h) ?? ['unknown', String(h)]
    w.write(JSON.stringify({ k: 'tap', n: st.step, ms: t.step, was: t.was, pre: t.pre, post: t.post, touch: t.touch.map((a) => a && a.map((c) => [...nm(c[0]), ...c.slice(1)])), balls: t.balls, events: t.events, flip: t.flip, inner: t.inner, kicks: ph.TAP.kicks.splice(0) }) + '\n')
  }
}
st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let ev = 0
for (let f = A; f <= B; f++) {
  const t = (f - 4758) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const c = new THREE.PerspectiveCamera(cam.fov, 16 / 9, 1, 100000)
  c.position.set(...cam.eye); c.up.set(...(cam.up ?? [0, 1, 0])); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix()
  const pr = (x, y, z) => { const p = new THREE.Vector3(x - 960, 540 - y, z).project(c); return [(p.x + 1) * 480, (1 - p.y) * 270, p.z] }
  const balls = fr.list.filter((s) => /^ball/.test(s.id)).map((s) => ({ id: s.id, x: s.x, y: s.y, w: s.w, h: s.h, z0: s.z0, z1: s.z1, o: s.opacity, at: pr(s.x + (s.w ?? 0) / 2, s.y + (s.h ?? 0) / 2, ((s.z0 ?? 0) + (s.z1 ?? s.z0 ?? 0)) / 2), v: s.v }))
  const evs = st.events.slice(ev).map((e) => ({ name: e.name, step: e.step, x: e.x, y: e.y })); ev = st.events.length
  w.write(JSON.stringify({ k: 'frame', f, step: st.step, pt: st.pageTimeAt(t), cam: { eye: cam.eye, target: cam.target, fov: cam.fov, up: cam.up }, cur: [fr.cursor.x, fr.cursor.y, fr.cursor.z], balls, evs }) + '\n')
}
await new Promise((r) => w.end(r))
console.log('frames', A, B, 'taps', seen, 'events', ev)
await close()
