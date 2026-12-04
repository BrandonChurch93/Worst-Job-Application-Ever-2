const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
let was = null
const short = (v) => (v ?? []).slice(0, 10).map((x) => (typeof x === 'number' ? +x.toFixed(2) : x)).join(',')
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const now = new Map(fr.list.filter((s) => s.v && !/^pinfx\.mark|^lamp\.(corporate|office)|^insert\.(corporate|office)/.test(s.id)).map((s) => [s.id, short(s.v) + (s.tone ? ' ' + s.tone : '')]))
  console.log('FRAME', f, 'shapes', fr.list.length)
  if (was) for (const [k, v] of now) if (was.get(k) !== v) console.log('  ', k, '|', was.get(k) ?? 'NEW', '=>', v)
  was = now
  st.advance(4)
}
await close()
