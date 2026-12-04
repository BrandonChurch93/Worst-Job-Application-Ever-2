import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const { openSession, renderJob } = await import(pathToFileURL(path.join(process.cwd(), 'tools/lib/capture.mjs')).href)
const [out, list] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  await renderJob(session, { kind: 'film', frame: 0, tier: 'draft' })
  console.log('pre: film frame 0 drawn first, not kept')
  for (const frame of list.split(',').map(Number)) {
    const t0 = Date.now()
    try {
      const png = await renderJob(session, { kind: 'film', frame, tier: process.env.TIER || 'draft' })
      fs.writeFileSync(path.join(out, `f-${String(frame).padStart(5, '0')}.png`), png)
      console.log(`frame ${frame} ${(Date.now() - t0) / 1000} s`)
    } catch (e) { console.log(`FAILED frame ${frame}: ${String(e.message).split('\n')[0]}`); try { await session.close() } catch {}; process.exit(3) }
  }
  console.log('problems', JSON.stringify([...new Set(session.problems)]))
} finally { await session.close() }
console.log('piece done')
