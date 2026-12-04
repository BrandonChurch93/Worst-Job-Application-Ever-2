// scratch: node pipeline/change002/pinfx-prof.mjs --frames F,F --skips "none;pinfx-fire;..." [--format preview] [--tier draft] [--keep NAME]
import fs from 'node:fs'
import path from 'node:path'
import { args, at } from '../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
const a = args()
const frames = String(a.frames).split(',').map(Number)
const skips = String(a.skips ?? 'none').split(';')
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const tier = String(a.tier ?? 'draft')
const draw = async (f, skip) => {
  const t0 = Date.now()
  const info = await session.page.evaluate(async ([n, t, s]) => { window.__pfxSkip = s; window.__pfxInfo = {}; await window.showcase.renderFilmFrame(n, t); return window.__pfxInfo }, [f, tier, skip])
  return [(Date.now() - t0) / 1000, info]
}
await draw(frames[0], 'all')
for (const skip of skips) {
  const row = []
  for (const f of frames) {
    const [s, info] = await draw(f, skip)
    row.push(`${f}: ${s.toFixed(1)} s`)
    if (a.info) console.log(JSON.stringify(info))
    if (a.keep) {
      const dir = at('out', 'work', 'pinfx', String(a.keep))
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, `${f}-${skip.replace(/[^a-z0-9]+/gi, '_')}.png`), await readCanvas(session.page))
    }
  }
  console.log(`SKIP ${skip} | ${row.join(' | ')}`)
}
console.log('PROBLEMS: ' + ([...new Set(session.problems)].join(' | ').slice(0, 2000) || 'none'))
process.exit(0)
