import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { heatOf, STRIKE } = await load('/src/pages/step3/strikes.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const seen = new Map()
while (stage.time < 24.3) {
  stage.advance(1)
  const s = stage.page.save().s
  const r = s.fx ?? []
  for (let i = 0; i < r.length; i += STRIKE.each) { const h = heatOf(r, i); const age = seen.has(r[i]) ? stage.time - seen.get(r[i])[0] : 0; if (!seen.has(r[i])) seen.set(r[i], [stage.time, r[i + 1], r[i + 2], r[i + 3], r[i + 4], r[i + 5], h, h, h]); else { const e = seen.get(r[i]); if (age <= 0.3) e[7] = Math.min(e[7], h); if (age <= 1.7) e[8] = Math.min(e[8], h) } }
}
for (const [k, v] of seen) if (v[0] > 19.5) console.log(k, 'film', v[0].toFixed(3), 'page', v[1].toFixed(3), 'at', v[2].toFixed(2), v[3].toFixed(2), 'hard', v[4], 'loot', v[5], 'heat', v[6].toFixed(2), 'least to 0.3 s', v[7].toFixed(2), 'least to 1.7 s', v[8].toFixed(2))
await close()
