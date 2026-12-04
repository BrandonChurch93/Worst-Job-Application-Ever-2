import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { heatOf, STRIKE } = await load('/src/pages/step3/strikes.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const seen = new Map()
while (stage.time < 22.7) {
  stage.advance(1)
  const s = stage.page.save().s
  const r = s.fx ?? []
  for (let i = 0; i < r.length; i += STRIKE.each) if (!seen.has(r[i])) seen.set(r[i], [stage.time, r[i + 1], r[i + 2], r[i + 3], r[i + 4], r[i + 5], heatOf(r, i)])
}
for (const [k, v] of seen) if (v[0] > 19.5) console.log(k, 'film', v[0].toFixed(3), 'page', v[1].toFixed(3), 'at', v[2].toFixed(2), v[3].toFixed(2), 'hard', v[4], 'loot', v[5], 'heat', v[6].toFixed(1))
await close()
