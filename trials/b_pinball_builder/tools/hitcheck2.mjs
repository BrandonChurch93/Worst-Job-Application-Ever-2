const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const list = (await load('/src/pages/step3/film-events.json')).default
const rows = list.events.filter((e) => e.kind === 'strike')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const from = Number(process.argv[3]), to = Number(process.argv[4])
st.advance((from - 1 - 4758) * 4)
const seen = new Map()
for (let f = from; f <= to; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  for (const s of fr.list) if (/^fx\.\d+$/.test(s.id) && !seen.has(s.v[3])) { seen.set(s.v[3], 1); console.log(f, s.id, (s.x / 96).toFixed(2), (s.y / 96).toFixed(2), JSON.stringify(s.v.map((v) => +v.toFixed(3)))) }
}
rows.forEach((r, i) => { if (r.frame >= from && r.frame <= to) console.log('row', i + 1, r.frame, r.id, r.ball, r.x, r.y, r.hard, r.loot) })
await close()
