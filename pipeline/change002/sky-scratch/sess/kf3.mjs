const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2]
const specs = process.argv.slice(3).map((v) => v.split('@'))
const reps = Number(process.env.REPS ?? 3)
const s = await openSession({ format: process.env.FORMAT ?? 'preview', assets: 'full' })
s.page.on('console', (m) => { const t = m.text(); if (t.startsWith('DBG')) console.log(t.slice(0, 90000)) })
fs.mkdirSync('/tmp/sess/K', { recursive: true })
if (process.env.PRE) await s.page.evaluate(process.env.PRE)
const one = async (f) => { const t0 = process.hrtime.bigint(); const png = await renderJob(s, { kind: 'film', frame: f, tier: process.env.TIER ?? 'draft' }); return [Number(process.hrtime.bigint() - t0) / 1e9, png] }
for (const [fs_, flag] of specs) {
  const f = Number(fs_)
  await s.page.evaluate((off) => { globalThis.__noPlates = off }, flag === 'off')
  const [first, png] = await one(f)
  fs.writeFileSync(`/tmp/sess/K/${tag}-f${f}${flag ?? ''}.png`, png)
  const again = []
  for (let i = 0; i < reps; i++) again.push((await one(f))[0])
  console.log('FRAME', tag, f, 'first', first.toFixed(2), 'again', again.map((v) => v.toFixed(2)).join(' '), 'least', Math.min(...again).toFixed(2))
}
for (const p of s.problems ?? []) console.log('PROBLEM', (typeof p === 'string' ? p : JSON.stringify(p)).slice(0, 2500))
await s.close()
process.exit(0)
