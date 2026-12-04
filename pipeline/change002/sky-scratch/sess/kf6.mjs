const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2]
const frames = process.argv.slice(3).map(Number)
const ways = (process.env.WAYS ?? "A").split(",").map((v) => v.includes("=") ? v.split("=") : [v, v])
const s = await openSession({ format: process.env.FORMAT ?? 'hd', assets: 'full' })
s.page.on('console', (m) => { const t = m.text(); if (t.startsWith('DBG')) console.log(t.slice(0, 6000)) })
if (process.env.PRE) await s.page.evaluate(process.env.PRE)
for (const f of frames) for (const [wn, w] of ways) {
  await s.page.evaluate((v) => { globalThis.__cone = v }, w)
  const png = await renderJob(s, { kind: 'film', frame: f, tier: process.env.TIER ?? "draft" })
  fs.writeFileSync(`/tmp/sess/K/${tag}${wn}-f${f}.png`, png)
  console.log('FRAME', tag + wn, f)
}
for (const p of s.problems ?? []) console.log('PROBLEM', (typeof p === 'string' ? p : JSON.stringify(p)).slice(0, 1500))
await s.close()
process.exit(0)
