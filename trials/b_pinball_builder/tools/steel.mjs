import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const from = +(process.argv[2] ?? 6110), to = +(process.argv[3] ?? 6140)
for (let f = 6100; f <= to; f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  if (f < from) continue
  const v = st.page.camera('film', t)
  const row = []
  for (const s of fr.list) {
    if (!/^ball\./.test(s.id) && !/^bumper\.office/.test(s.id)) continue
    const q = projectPage(v, s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2)
    const e = projectPage(v, s.x + s.w, s.y + s.h / 2, s.z0 + s.w / 2)
    row.push(`${s.id.replace('bumper.office.bumper', 'cup').replace('ball.', 'b.')}(${((s.x + s.w / 2) / 96).toFixed(2)},${((s.y + s.h / 2) / 96).toFixed(2)} scr ${Math.round(q.x)},${Math.round(q.y)} w${Math.round(2 * Math.hypot(e.x - q.x, e.y - q.y))})`)
  }
  console.log(f, row.join(' '))
}
await close()
