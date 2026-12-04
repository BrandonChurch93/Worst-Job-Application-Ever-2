import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (let f = Number(a.from); f <= Number(a.to); f += Number(a.every ?? 2)) {
    const png = await renderJob(session, { kind: 'film', frame: f, tier: 'draft' })
    fs.writeFileSync(path.join(out, `f${f}.png`), png)
    console.log(`frame ${f}`)
  }
} finally {
  await session.close()
}
