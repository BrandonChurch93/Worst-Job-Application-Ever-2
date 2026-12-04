const root = '/tmp/s-a1'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 4758; f <= 5688; f++) {
  const fr = st.frameAt((f - 4758 + 0.25) / 60)
  if (f !== 5688 && f !== 5600) continue
  const s = fr.list.find((x) => x.id === 'ball.clear')
  console.log(f, 'ball v', JSON.stringify(s.v?.map((x) => Number(x.toFixed(3)))))
  const p = st.cursor.pose()
  console.log(f, 'cursor pose keys', Object.keys(p).join(','))
  console.log(f, 'feel', JSON.stringify(p.feel), 'look', JSON.stringify(p.look ?? null).slice(0, 300))
}
await close()
