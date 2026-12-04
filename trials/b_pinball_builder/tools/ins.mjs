import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { table } = await load('/src/table/layout.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
console.log('INS inserts ' + JSON.stringify(table.inserts.filter((n) => n.tier === 2).map((n) => [n.id, n.picture, n.mode, n.c ?? [n.x, n.y]])))
for (let f = 6880; f <= 6925; f++) {
  const fr = st.frameAt((f - 4758) / 60)
  if (f < 6900 || (f > 6912 && f % 3)) continue
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const g = null
  console.log('INS ' + f + ' ball ' + ((b.x + 48 - 960) / 96).toFixed(2) + ',' + ((b.y + 48) / 96).toFixed(2) + ' general ' + JSON.stringify(g?.v?.map((x) => +x.toFixed(2))) + ' ' + fr.list.filter((s) => s.id.startsWith('insert.') && /street/.test(s.id)).map((s) => s.id.replace('insert.', '') + ':' + (s.v ?? []).map((x) => x.toFixed(2)).join('/')).join(' '))
}
await close()
