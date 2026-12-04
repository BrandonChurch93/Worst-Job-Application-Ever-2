import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
import { writeFileSync } from 'node:fs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = {}
let prev = null
for (let f = 5235; f <= 7100; f++) {
  let most = 0, sq = 0
  for (let k = 0; k <= 8; k++) {
    const c = st.frameAt((f - 4758 + (k / 8) * 0.4999) / 60 + 1e-7).cursor
    const a = c.lean + c.spin
    if (k > 0) { most += Math.abs(a - prev.a); sq += Math.abs(c.squash - prev.q) }
    prev = { a, q: c.squash }
  }
  out[f] = [+most.toFixed(3), +sq.toFixed(3)]
}
writeFileSync(process.argv[2], JSON.stringify(out))
const big = Object.entries(out).filter(([, v]) => v[0] > 0.2)
console.log('frames in which the arrow turns more than 0.2 rad while the shutter is open:', big.length)
console.log(big.map(([f, v]) => f + ':' + v[0]).join(' '))
await close()
