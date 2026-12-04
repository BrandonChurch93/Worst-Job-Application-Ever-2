import crypto from 'node:crypto'
const root = process.argv[2]; const frames = process.argv.slice(3).map(Number)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let at = 4757
for (const f of frames) {
  st.advance((f - 1 - at) * 4); at = f - 1
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const h = (v) => crypto.createHash('sha256').update(JSON.stringify(v) ?? 'u').digest('hex').slice(0, 8)
  const out = {}
  for (const k of Object.keys(fr)) if (k !== 'list') out[k] = h(fr[k])
  const ids = {}
  for (const s of fr.list) { const k = s.id.split('.')[0].replace(/-?\d+$/, ''); ids[k] = h([ids[k], s]) }
  console.log(f, JSON.stringify(out), JSON.stringify(ids))
}
await close()
