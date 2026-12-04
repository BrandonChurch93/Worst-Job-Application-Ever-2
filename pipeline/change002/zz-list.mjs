import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const f of String(a.frames).split(',').map(Number)) {
    const png = await renderJob(session, { kind: 'film', frame: f, tier: String(a.tier ?? 'draft') })
    fs.writeFileSync(path.join(out, `f${String(f).padStart(6, '0')}.png`), png)
    console.log(`frame ${f}`)
  }
} finally {
  await session.close()
}
