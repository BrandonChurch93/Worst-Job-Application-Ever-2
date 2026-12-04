const root = '/tmp/s-a1'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 4758; f <= 5707; f++) {
  const fr = st.frameAt((f - 4758 + 0.25) / 60)
  if (f !== 5707 && f !== 5688 && f !== 5680) continue
  const s = fr.list.find((x) => x.id === 'ball.clear')
  const p = st.cursor.pose()
  console.log(f, 'damage', JSON.stringify(p.damage), 'wounds', JSON.stringify(p.wounds).slice(0,400), 'reaction', p.reaction, 'healing', JSON.stringify(p.healing))
}
await close()
