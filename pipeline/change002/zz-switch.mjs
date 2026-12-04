import fs from 'node:fs'
import path from 'node:path'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const out = process.argv[2]
const jobs = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  for (const [frame, name, set, tier] of jobs) {
    await session.page.evaluate(([s]) => { window.__hide = s.hide ?? []; window.__pool = s.pool ?? null; window.__list = s.list ?? 0; window.__sw = s.sw ?? null }, [set])
    const png = await renderJob(session, { kind: 'film', frame, tier })
    fs.writeFileSync(path.join(out, `f${frame}-${name}.png`), png)
    if (set.list) fs.writeFileSync(path.join(out, `names-${frame}.txt`), (await session.page.evaluate(() => window.__names ?? [])).join('\n'))
    if (set.sw?.cams) fs.writeFileSync(path.join(out, `cams-${frame}-${name}.txt`), (await session.page.evaluate(() => { const c = window.__cams ?? []; window.__cams = []; return c })).join('\n'))
    console.log(`frame ${frame} ${name}`)
  }
} finally {
  await session.close()
}
