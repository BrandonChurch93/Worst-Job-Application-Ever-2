const R = process.env.R
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2]
const specs = JSON.parse(process.argv[3])
const s = await openSession({ format: 'preview', assets: 'full' })
for (const [i, spec] of specs.entries()) {
  const png = await renderJob(s, { kind: 'still', spec: { ...spec, tier: 'draft' } })
  fs.writeFileSync(`/tmp/sess/K/live-${tag}-${i}.png`, png)
  console.log('STILL', tag, i, JSON.stringify(spec), png.length)
}
for (const p of s.problems ?? []) console.log('PROBLEM', String(p).slice(0, 300))
await s.close()
process.exit(0)
