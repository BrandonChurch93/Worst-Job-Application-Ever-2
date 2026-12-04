// node frames2.mjs --out DIR --frames 10069@puff,10069@smoke+shadow,10069  (scratch: @names set window.__woundOff, '+' between names)
import fs from 'node:fs'
import path from 'node:path'
const WT = process.env.WT || '/home/user/workspace/wja-scratch/c8/wreck-wt'
const { args } = await import(`${WT}/tools/lib/paths.mjs`)
const { openSession, renderJob } = await import(`${WT}/tools/lib/capture.mjs`)
const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const jobs = String(a.frames).split(',').map((t) => { const [f, off] = t.split('@'); return { f: Number(f), off: (off ?? '').split('+').filter(Boolean).join(',') } })
const s = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const j of jobs) {
    // (The Builder, 3:42 AM MT, December 2: one frame at a time; start a frame only when the disk reads 850 MB or more.)
    let free = 0
    for (let w = 0; w < 150; w++) { const st = fs.statfsSync('/'); free = Math.floor(st.bavail * st.bsize / 1048576); if (free >= 850) break; console.log(`wait: ${free} MB free before ${j.f}`); await new Promise((r) => setTimeout(r, 10000)) }
    if (free < 850) { console.log(`STOP before ${j.f}: ${free} MB free`); process.exitCode = 9; break }
    const t0 = Date.now()
    await s.page.evaluate((v) => { window.__woundOff = v }, j.off)
    const png = await renderJob(s, { kind: 'film', frame: j.f, tier: String(a.tier ?? 'draft') })
    fs.writeFileSync(path.join(out, `f${j.f}${j.off ? '-' + j.off.replace(/,/g, '+') : ''}.png`), png)
    console.log(`frame ${j.f} off [${j.off}] ${((Date.now() - t0) / 1000).toFixed(1)} s problems ${s.problems.length} free ${free} MB`)
  }
  if (s.problems.length) console.log(s.problems.slice(0, 8).join('\n'))
} finally { await s.close() }
