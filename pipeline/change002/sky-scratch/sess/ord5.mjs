const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2], seq = process.argv.slice(3).map(Number)
const s = await openSession({ format: 'preview', assets: 'full' })
for (const [i, f] of seq.entries()) {
  await s.page.evaluate(() => { globalThis.__em = [] })
  const png = await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })
  fs.writeFileSync(`/tmp/sess/K/${tag}${i}-f${f}.png`, png)
  const em = await s.page.evaluate(() => { const u = {}; for (const l of globalThis.__em) { const k = JSON.stringify(l); u[k] = (u[k] || 0) + 1 } return Object.entries(u).slice(0, 6).map(([k, n]) => n + 'x ' + k.slice(0, 900)) })
  console.log('FRAME', tag + i, f, 'EM', em.join(' || '))
}
await s.close()
process.exit(0)
