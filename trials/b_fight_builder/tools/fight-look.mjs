// Fight helper's own look script for the LOCAL join: one lens per frame. node look.mjs --out DIR --list '[[frame, lens, tag], ...]'
import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const list = JSON.parse(fs.readFileSync(String(a.list), 'utf8'))
const session = await openSession({ format: String(a.format ?? 'hd'), assets: 'full' })
try {
  for (const [frame, lens, tag, extra] of list) {
    const t0 = Date.now()
    await session.page.evaluate((c) => { if (c === 'film') delete globalThis.__row; else globalThis.__row = c }, lens)
    await session.page.evaluate((x) => { globalThis.__x = x }, extra ?? null) // join-only switches that are not a lens (the film's own lens has no row)
    const png = await renderJob(session, { kind: 'film', frame, tier: String(a.tier ?? 'draft') })
    fs.writeFileSync(path.join(out, `${tag}-f${String(frame).padStart(6, '0')}.png`), png)
    console.log(`frame ${frame} ${tag} ${Date.now() - t0} ms`)
  }
  if (session.problems.length) console.log(session.problems.slice(0, 5).join('\n'))
} finally { await session.close() }
