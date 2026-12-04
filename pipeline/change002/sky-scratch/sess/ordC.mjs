const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const [dir, a, b, st] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5])]
fs.mkdirSync(dir, { recursive: true })
const s = await openSession({ format: 'preview', assets: 'full' })
for (let f = a; f <= b; f += st) { fs.writeFileSync(`${dir}/f${f}.png`, await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })); console.log('FRAME', f) }
await s.close()
process.exit(0)
