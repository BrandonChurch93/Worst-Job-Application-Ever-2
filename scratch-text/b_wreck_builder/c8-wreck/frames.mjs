// node frames.mjs --out DIR --frames 8030,8184 [--format preview] [--tier draft]
import fs from 'node:fs'
import path from 'node:path'
const WT = process.env.WT || '/home/user/workspace/wja-scratch/c8/wreck-wt'
const { args } = await import(`${WT}/tools/lib/paths.mjs`)
const { openSession, renderJob } = await import(`${WT}/tools/lib/capture.mjs`)
const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const frames = String(a.frames).split(',').map(Number)
const s = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const f of frames) {
    const t0 = Date.now()
    const png = await renderJob(s, { kind: 'film', frame: f, tier: String(a.tier ?? 'draft') })
    fs.writeFileSync(path.join(out, `f${f}.png`), png)
    console.log(`frame ${f} ${((Date.now() - t0) / 1000).toFixed(1)} s problems ${s.problems.length}`)
  }
  if (s.problems.length) console.log(s.problems.slice(0, 8).join('\n'))
} finally { await s.close() }
