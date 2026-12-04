import fs from 'node:fs'
import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = {}
const want = new Set([...Array.from({ length: 12 }, (_, i) => 6129 + i), 6172])
for (let f = 6100; f <= 6181; f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  if (!want.has(f) && f < 6120) continue
  const v = st.page.camera('film', t)
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const q = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2)
  const e = projectPage(v, b.x + b.w, b.y + b.h / 2, b.z0 + b.w / 2)
  out[f] = [Math.round(q.x), Math.round(q.y), Math.round(2 * Math.hypot(e.x - q.x, e.y - q.y))]
}
fs.writeFileSync('/tmp/ctr.json', JSON.stringify(out))
const xs = Object.values(out).map((o) => o[0])
console.log('CTR ' + JSON.stringify(Object.fromEntries([...want].map((f) => [f, out[f]]))))
console.log('CTR ball middle across the picture 6120 to 6181: ' + Math.min(...xs) + ' to ' + Math.max(...xs) + ' px of 1920')
await close()
