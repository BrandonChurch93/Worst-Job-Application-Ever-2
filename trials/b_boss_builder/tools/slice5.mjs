// slice4.mjs (slice3 + a film frame drawn FIRST in the session and not kept, by the Builder's ruling of 6:30 PM MT Dec 2: the dust puffs take their light colour from the first frame a session draws)
// slice3.mjs (strict, one session, stops at the first failed picture): film frames through the film's own frame renderer, preview format (960x540), draft tier. Run from the root of the copy.
//   node slice4.mjs <outDir> <first> <last> <step> <overlapFrame> <preFrame|none>
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const { openSession, renderJob } = await import(pathToFileURL(path.join(process.cwd(), 'tools/lib/capture.mjs')).href)
const [out, first, last, step, over, pre] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const frames = []
for (let f = Number(first); f <= Number(last); f += Number(step)) frames.push(f)
if (process.env.FRAMES) { frames.length = 0; frames.push(...process.env.FRAMES.split(",").map(Number)) }
let session = await openSession({ format: 'preview', assets: 'full' })
const file = (f) => path.join(out, `f-${String(f).padStart(5, '0')}.png`)
try {
  if (pre !== undefined && pre !== 'none') {
    const t0 = Date.now()
    try {
      await renderJob(session, { kind: 'film', frame: Number(pre), tier: 'draft' })
      console.log(`pre: film frame ${Number(pre)} drawn first in the session, not kept, ${(Date.now() - t0) / 1000} s`)
    } catch (e) {
      console.log(`FAILED pre frame ${pre}: ${String(e.message).split('\n')[0]}`)
      console.log(`GIVEN UP pre frame ${pre}: the slice stops here, no second session`)
      try { await session.close() } catch {}
      process.exit(3)
    }
  }
  for (const frame of frames) {
    if (fs.existsSync(file(frame))) { console.log(`frame ${frame} kept`); continue }
    let done = false
    for (let attempt = 1; attempt <= 1 && !done; attempt++) {
      const t0 = Date.now()
      try {
        const png = await renderJob(session, { kind: 'film', frame, tier: 'draft' })
        fs.writeFileSync(file(frame) + '.tmp', png); fs.renameSync(file(frame) + '.tmp', file(frame))
        console.log(`frame ${frame} ${(Date.now() - t0) / 1000} s${attempt > 1 ? ' SECOND TRY' : ''}`)
        done = true
      } catch (e) {
        // strict: a new session in the middle of a slice may begin inside a hold of the boss scene and draw wrong pictures; stop instead
        console.log(`FAILED frame ${frame} try ${attempt}: ${String(e.message).split('\n')[0]}`)
        console.log(`GIVEN UP frame ${frame}: the slice stops here, no second session`)
        try { await session.close() } catch {}
        process.exit(3)
      }
    }
    if (!done) console.log(`GIVEN UP frame ${frame}`)
  }
  console.log('problems', JSON.stringify([...new Set(session.problems)]))
} finally { await session.close() }
console.log('piece done')
