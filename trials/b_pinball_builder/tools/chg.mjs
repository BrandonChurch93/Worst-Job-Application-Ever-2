import crypto from 'node:crypto'
const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
const was = {}
const out = {}
for (let f = a; f <= b; f++) {
  for (let q = 0; q < 4; q++) {
    const fr = st.frameAt((f - 4758 + q / 4) / 60 + 0.0001 / 60)
    for (const s of fr.list) {
      if (/^(whole|sign|header|progress|heading|subline|intro|apron|drain|result|go)/.test(s.id)) continue
      const h = crypto.createHash('sha256').update(JSON.stringify(s)).digest('hex').slice(0, 8)
      if (was[s.id] !== undefined && was[s.id] !== h) (out[s.id] ??= new Set()).add(f - a)
      was[s.id] = h
    }
  }
  st.advance(4)
}
for (const k of Object.keys(out)) console.log(k, [...out[k]].join(','))
await close()
