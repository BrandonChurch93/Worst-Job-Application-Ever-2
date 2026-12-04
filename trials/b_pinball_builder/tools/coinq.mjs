const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
const C = [0, 4, 8, 6]
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const fx = fr.list.filter((s) => s.part === 'table-lights' && s.id.startsWith('fx.') && s.id !== 'fx.hero' && s.v && s.v.length >= 4)
  const coins = fx.filter((s) => s.v[2] === 1 && s.v[0] < 1.25).reduce((n, s) => n + C[s.v[1]], 0)
  console.log(f, 'strikes', fx.length, 'coin strikes alive', fx.filter((s) => s.v[2] === 1 && s.v[0] < 1.25).length, 'coins asked', coins, 'hard', fx.map((s) => s.v[1]).join(''))
  st.advance(4)
}
await close()
