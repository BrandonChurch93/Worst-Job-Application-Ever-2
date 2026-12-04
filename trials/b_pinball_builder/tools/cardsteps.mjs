const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const n0 = (a - 4758) * 4
st.advance(n0)
const rows = []
for (let n = n0; n <= (b - 4758) * 4; n++) {
  const fr = st.frameAt(n / 240)
  const pick = (id) => fr.list.find((s) => s.id === id)
  const ids = ['result', 'result-title', 'result-body', 'go-cap', 'go-label']
  rows.push((n - n0) + ' ' + ids.map((id) => { const s = pick(id); return s ? [s.x, s.y, s.w, s.h, s.z0, s.z1, s.tone, s.kind].join(',') : '-' }).join(' | '))
  st.advance(1)
}
console.log(rows.join('\n'))
await close()
