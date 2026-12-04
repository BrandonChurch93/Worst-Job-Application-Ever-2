const root = '/tmp/s-a1'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 4758; f <= 6906; f++) {
  const fr = st.frameAt((f - 4758 + 0.25) / 60)
  if (![5688, 6546, 6906].includes(f)) continue
  const p = fr.cursor
  const r = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Number(v.toFixed(3)) : v))
  const { feel, wounds, strips, ...rest } = p
  console.log(f, 'pose', r(rest).slice(0, 700))
  console.log(f, 'feel', r(feel), 'wounds', r(wounds))
  const hero = fr.list.find((x) => x.id === 'fx.hero')
  const ball = fr.list.find((x) => x.id === 'ball.clear')
  console.log(f, 'hero v', r(hero?.v), 'ball v', r(ball?.v))
}
await close()
