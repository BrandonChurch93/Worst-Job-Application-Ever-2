const root = process.argv[2]; const from = Number(process.argv[3]); const to = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((from - 1 - 4758) * 4)
let out = []; let last = ''
for (let f = from; f <= to; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const h = fr.list.find((s) => s.id === 'fx.hero'); const p = fr.list.find((s) => s.id === 'pinfx.fire.0')
  const k = `${h ? h.v[3] : '-'}/${p ? (p.v[0] > 0 ? 'fire' : 'nofire') : 'none'}`
  if (k !== last) { out.push(`${f}:${k}`); last = k }
  st.advance(4)
}
console.log(out.join(' '))
await close()
