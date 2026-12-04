import crypto from 'node:crypto'
import { writeFileSync } from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const h = (x) => crypto.createHash('sha256').update(JSON.stringify(x) ?? 'none').digest('hex').slice(0, 12)
const rows = []
for (let f = 0; f < 2520; f++) {
  st.seek(f / 60)
  const saved = st.save()
  const { s, ...page } = saved.page
  const row = { f: 4758 + f }
  for (const k of Object.keys(saved)) if (k !== 'page') row[k] = h(saved[k])
  for (const k of Object.keys(page)) row['page.' + k] = k === 'm' ? 0 : h(page[k])
  if (page.m) for (const k of Object.keys(page.m)) row['m.' + k] = h(page.m[k])
  for (const k of Object.keys(s)) row['s.' + k] = h(s[k])
  rows.push(row)
}
writeFileSync(process.argv[3], JSON.stringify(rows))
await close()
