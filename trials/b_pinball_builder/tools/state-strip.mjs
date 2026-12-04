import crypto from 'node:crypto'
import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const h = crypto.createHash('sha256')
const g = crypto.createHash('sha256')
const fresh = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let withLit = 0
for (let f = 0; f < 2520; f++) {
  fresh.seek(f / 60)
  const saved = fresh.save()
  const { over, ...rest } = saved.page.s
  const { lit, ...bare } = rest
  if (lit) withLit++
  h.update(JSON.stringify({ ...saved, page: { ...saved.page, s: rest } }))
  g.update(JSON.stringify({ ...saved, page: { ...saved.page, s: bare } }))
}
console.log('without over', h.digest('hex').slice(0, 16), 'without over and lit', g.digest('hex').slice(0, 16), 'frames with lit', withLit)
await close()
