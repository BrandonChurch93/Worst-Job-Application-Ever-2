import fs from 'node:fs'
import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = {}
for (let f = 4758; f <= 7085; f++) {
  const fr = st.frameAt((f - 4758 + 0.5) / 60)
  if (f < 5172) continue
  const has = (id) => fr.list.find((x) => x.id === id)
  const hero = has('fx.hero')
  const pf = has('pinfx.fire.0'); out[f] = { fire: pf ? 1 : 0, level: pf ? +pf.v[0].toFixed(2) : 0, smoulder: pf ? +pf.v[4].toFixed(2) : 0, trail: has('show.trail') ? 1 : 0, hero: hero ? [hero.v[3], +hero.v[4].toFixed(1), hero.v[5]] : null, ring: has('show.ring') ? 1 : 0, chase: has('show.chase') ? 1 : 0, rings: fr.list.filter((x) => /^fx\.\d/.test(x.id)).length, marks: fr.list.filter((x) => x.id.startsWith('pinfx.mark.')).length, fires: fr.list.filter((x) => x.id.startsWith('pinfx.fire.')).map((x) => x.id.slice(11)) }
}
fs.writeFileSync(process.argv[2], JSON.stringify(out))
console.log('frames', Object.keys(out).length)
await close()
