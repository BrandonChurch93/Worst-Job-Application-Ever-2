const R = '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const frames = process.argv.slice(2).map(Number)
const s = await openSession({ format: 'preview', assets: 'full' })
fs.mkdirSync('/tmp/sess/K', { recursive: true })
for (const f of frames) {
  const t0 = process.hrtime.bigint()
  const png = await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })
  const sec = Number(process.hrtime.bigint() - t0) / 1e9
  fs.writeFileSync(`/tmp/sess/K/f${f}.png`, png)
  console.log('FRAME', f, sec.toFixed(2), 's', png.length, 'bytes')
}
await s.close()
process.exit(0)
