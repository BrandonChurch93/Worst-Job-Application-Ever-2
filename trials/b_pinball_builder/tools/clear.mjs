import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const from = +(process.argv[2] ?? 6085), to = +(process.argv[3] ?? 6205)
for (let f = from - 20; f <= to; f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  if (f < from) continue
  const v = st.page.camera('film', t)
  const s = fr.list.find((x) => x.id === 'ball.clear')
  const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2)
  const e = projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2)
  const sv = st.save()
  const b = sv.page.m.balls[0]
  console.log(f, 'scene', sv.page.s.t.toFixed(3), 'ball', (s.x / 96 + 0.5 - 10).toFixed(2), (s.y / 96 + 0.5).toFixed(2), 'z', (s.z0 / 96).toFixed(2), b.mode, 'tier', b.tier, 'scr', Math.round(q.x), Math.round(q.y), 'w', Math.round(2 * Math.hypot(e.x - q.x, e.y - q.y)), 'eye', v.eye.map((x) => (x / 96).toFixed(2)).join(','), 'steel', fr.list.filter((x) => /^ball\.steel/.test(x.id)).length)
}
await close()
