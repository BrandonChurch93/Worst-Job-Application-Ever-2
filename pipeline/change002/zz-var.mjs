import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const list = JSON.parse(fs.readFileSync(String(a.list), 'utf8'))
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const [name, frame, lens] of list) {
    await session.page.evaluate((c) => { globalThis.__lz = c }, lens ? { [frame]: lens } : {})
    const png = await renderJob(session, { kind: 'film', frame, tier: String(a.tier ?? 'draft') })
    fs.writeFileSync(path.join(out, `${name}-f${String(frame).padStart(6, '0')}.png`), png)
    console.log(`${name} ${frame}`)
  }
  if (session.problems.length) console.log(session.problems.slice(0, 5).join('\n'))
} finally {
  await session.close()
}
