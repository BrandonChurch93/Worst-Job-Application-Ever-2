const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
let was = null
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const now = new Map(fr.list.filter((s) => s.part === 'table-lights').map((s) => [s.id.replace(/\.\d+$/, '.N'), s]))
  const kinds = {}
  for (const s of fr.list) if (s.part === 'table-lights') { const k = s.id.replace(/\.\d+$/, '.N'); kinds[k] = (kinds[k] ?? 0) + 1 }
  if (was) {
    const on = Object.keys(kinds).filter((k) => !(k in was)); const off = Object.keys(was).filter((k) => !(k in kinds))
    const ch = Object.keys(kinds).filter((k) => k in was && was[k] !== kinds[k]).map((k) => `${k} ${was[k]}>${kinds[k]}`)
    console.log(f, 'new', on.join(' ') || '-', '| gone', off.join(' ') || '-', '| count', ch.join(' ') || '-')
  } else console.log(f, JSON.stringify(kinds))
  for (const k of ['pinfx.calm', 'pinfx.dark', 'pinfx.light', 'pinfx.storm', 'pinfx.bolt.N', 'show.chase']) { const s = now.get(k); if (s) console.log('   ', k, JSON.stringify(s.v).slice(0, 160)) }
  was = kinds
  st.advance(4)
}
await close()
