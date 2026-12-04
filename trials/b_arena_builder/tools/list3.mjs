// node /tmp/probe/list3.mjs JOBS.json  (run from the root of the tree): one fresh session, film frame 0 drawn first and not kept, then each job {tag, frame, tier, js}: js is run in the page first, picture to /tmp/p197-<frame>-<tag>.png
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const { openSession, renderJob } = await import(pathToFileURL(path.join(process.cwd(), 'tools/lib/capture.mjs')).href)
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const session = await openSession({ format: 'preview', assets: 'full' })
let code = 0
try {
  await renderJob(session, { kind: 'film', frame: 0, tier: 'draft' }); console.log('film frame 0 drawn first, not kept')
  for (const j of jobs) {
    const t0 = Date.now()
    const said = j.js ? await session.page.evaluate(j.js) : ''
    const png = await renderJob(session, { kind: 'film', frame: j.frame, tier: j.tier })
    fs.writeFileSync(`/tmp/p197-${j.frame}-${j.tag}.png`, png)
    console.log(`job ${j.tag}: frame ${j.frame} tier ${j.tier} ${(Date.now() - t0) / 1000} s | page said: ${JSON.stringify(said)}`)
  }
  console.log('problems', JSON.stringify([...new Set(session.problems)]))
} catch (e) { console.log(`FAILED ${String(e.message).split('\n')[0]}`); code = 3 } finally { await session.close() }
process.exit(code)
