import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const [from, to] = process.argv.slice(2).map(Number)
for (let f = 4758; f <= to; f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  if (f < from) continue
  const v = st.page.camera('film', t)
  const fx = fr.list.filter((x) => x.id.startsWith('fx.') )
  const out = []
  for (const s of fx) {
    const q = projectPage(v, s.x, s.y, s.z0)
    out.push(`${s.id}[${(s.v ?? []).slice(0, 6).map((n) => Math.round(n * 1000) / 1000).join(',')}]@${Math.round(q.x)},${Math.round(q.y)}`)
  }
  const c = fr.list.find((x) => x.id === 'ball.clear')
  const q = c ? projectPage(v, c.x + c.w / 2, c.y + c.h / 2, c.z0 + c.w / 2) : null
  const e = c ? projectPage(v, c.x + c.w, c.y + c.h / 2, c.z0 + c.w / 2) : null
  console.log(f, 'clear', q ? `${Math.round(q.x)},${Math.round(q.y)} r${Math.round(Math.hypot(e.x - q.x, e.y - q.y))}` : '-', out.join(' '))
}
await close()
