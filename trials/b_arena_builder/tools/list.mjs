// node /tmp/probe/list.mjs TAG f1,f2,... [PRE|none]  (run from the root of the tree): one fresh session through the film's own frame renderer (preview 960x540, draft),
// film frame PRE drawn first and not kept (default 0; none: nothing first), then the frames in that order; each picture goes to /tmp/p197-<frame>-<TAG>.png. Stops at the first failed picture.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const { openSession, renderJob } = await import(pathToFileURL(path.join(process.cwd(), 'tools/lib/capture.mjs')).href)
const [tag, list, pre = '0'] = process.argv.slice(2)
const session = await openSession({ format: 'preview', assets: 'full' })
let code = 0
try {
  if (pre !== 'none') { await renderJob(session, { kind: 'film', frame: Number(pre), tier: 'draft' }); console.log(`list ${tag}: film frame ${pre} drawn first, not kept`) }
  for (const f of list.split(',').map(Number)) {
    const t0 = Date.now()
    const png = await renderJob(session, { kind: 'film', frame: f, tier: 'draft' })
    fs.writeFileSync(`/tmp/p197-${f}-${tag}.png`, png)
    console.log(`list ${tag}: frame ${f} ${(Date.now() - t0) / 1000} s`)
  }
  console.log('problems', JSON.stringify([...new Set(session.problems)]))
} catch (e) { console.log(`FAILED ${String(e.message).split('\n')[0]}`); code = 3 } finally { await session.close() }
process.exit(code)
