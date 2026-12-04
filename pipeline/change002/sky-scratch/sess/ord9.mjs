const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2], seq = process.argv.slice(3).map(Number)
const s = await openSession({ format: process.env.FORMAT ?? 'preview', assets: 'full' })
for (const [i, f] of seq.entries()) { fs.writeFileSync(`/tmp/sess/K/${tag}${i}-f${f}.png`, await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })); console.log('FRAME', tag + i, f) }
await s.close()
process.exit(0)
