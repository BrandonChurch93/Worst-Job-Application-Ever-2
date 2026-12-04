const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  for (let k = 0; k < 4; k++) {
    const fr = st.frameAt((f - 4758 + k / 4 + 0.0001) / 60)
    const c = fr.cursor
    if (f === a && k === 0) console.log(JSON.stringify(c).slice(0, 900))
    const r = (x) => typeof x === 'number' ? x.toFixed(2) : JSON.stringify(x, (key, v) => typeof v === 'number' ? Number(v.toFixed(2)) : v)
    console.log(f, k, Object.keys(c).filter((n) => !['kind', 'id'].includes(n)).map((n) => n + ' ' + r(c[n])).join(' ').slice(0, 420))
    st.advance(1)
  }
}
await close()
