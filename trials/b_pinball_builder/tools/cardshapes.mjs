import crypto from 'node:crypto'
const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4]); const sub = Number(process.argv[5] ?? 1)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  for (let q = 0; q < sub; q++) {
    const t = (f - 4758 + q / sub) / 60 + 0.0001 / 60
    const fr = st.frameAt(t)
    const cam = st.page.camera('film', st.pageTimeAt(t))
    const own = fr.list.filter((s) => /^(result|go)/.test(s.id))
    const rest = fr.list.filter((s) => !/^(result|go)/.test(s.id)).map((s) => s.id).length
    console.log((f - a) + '.' + q + ' ' + crypto.createHash('sha256').update(JSON.stringify(own)).digest('hex').slice(0, 12) + ' ' + crypto.createHash('sha256').update(JSON.stringify(cam)).digest('hex').slice(0, 12) + ' ' + own.length)
  }
  st.advance(4)
}
await close()
