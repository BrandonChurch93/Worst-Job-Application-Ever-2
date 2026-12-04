const R = '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2]
const frames = process.argv.slice(3).map(Number)
const reps = Number(process.env.REPS ?? 3)
const s = await openSession({ format: 'preview', assets: 'full' })
s.page.on('console', (m) => { const t = m.text(); if (t.startsWith('DBG')) console.log(t.slice(0, 400)) })
fs.mkdirSync('/tmp/sess/K', { recursive: true })
const one = async (f) => { const t0 = process.hrtime.bigint(); const png = await renderJob(s, { kind: 'film', frame: f, tier: 'draft' }); return [Number(process.hrtime.bigint() - t0) / 1e9, png] }
for (const f of frames) {
  const [first, png] = await one(f)
  fs.writeFileSync(`/tmp/sess/K/${tag}-f${f}.png`, png)
  const again = []
  for (let i = 0; i < reps; i++) again.push((await one(f))[0])
  console.log('FRAME', tag, f, 'first', first.toFixed(2), 'again', again.map((v) => v.toFixed(2)).join(' '), 'least', Math.min(...again).toFixed(2))
}
for (const p of s.problems ?? []) console.log('PROBLEM', String(p).slice(0, 300))
await s.close()
process.exit(0)
