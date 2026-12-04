import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const L = await load('/src/table/layout.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = [6890, 6896, 6900, 6904, 6906, 6907, 6908, 6912, 6916, 6917, 6920, 6924, 6930, 6940, 6950]
console.log('BALL px', L.BALL)
for (let f = 4758; f <= 6950; f++) {
  const t = (f - 4758) / 60 + 0.0001
  const fr = st.frameAt(t)
  if (!want.includes(f)) continue
  const v = st.page.camera('film', t)
  const r = (n) => n.map((x) => +(x / L.BALL).toFixed(2))
  const out = [f, 'eye', r(v.eye), 'at', r(v.target), 'fov', v.fov, 'ap', v.aperture, 'focus', v.focus && +(v.focus / L.BALL).toFixed(1)]
  console.log(out.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '))
  for (const s of fr.list.filter((x) => /^ball\./.test(x.id) && !/\./.test(x.id.slice(5)))) {
    const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, (s.z0 ?? 0) + s.w / 2)
    const e = projectPage(v, s.x + s.w, s.y + s.h / 2, (s.z0 ?? 0) + s.w / 2)
    console.log('   ', s.id, 'page', r([s.x + s.w / 2, s.y + s.h / 2, (s.z0 ?? 0) + s.w / 2]), 'screen', Math.round(q.x), Math.round(q.y), 'wide', Math.round(2 * Math.hypot(e.x - q.x, e.y - q.y)))
  }
}
await close()
