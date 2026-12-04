import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const runs = []
let was = ''
for (let f = 4758; f <= 7040; f++) {
  const fr = st.frameAt((f - 4758 + 0.25) / 60)
  const hero = fr.list.some((x) => x.id === 'fx.hero')
  const strikes = fr.list.filter((x) => x.id.startsWith('fx.') && x.id !== 'fx.hero' && x.v && x.v[0] < 0.034).length
  const c = fr.list.some((x) => x.id === 'ball.clear')
  const key = `${c ? 'ball' : 'noball'} ${hero ? 'hero' : 'nohero'}`
  if (key !== was) { runs.push([f, key, 0]); was = key }
  runs[runs.length - 1][2] += strikes
}
for (let i = 0; i < runs.length; i++) console.log(runs[i][0], 'to', (runs[i + 1]?.[0] ?? 7041) - 1, runs[i][1], 'young strikes seen', runs[i][2])
await close()
