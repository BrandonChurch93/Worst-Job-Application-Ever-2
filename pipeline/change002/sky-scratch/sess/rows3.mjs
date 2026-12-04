const R = process.env.R ?? '/tmp/cc_j97/'
const { openSession, readCanvas } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const s = await openSession({ format: 'preview', assets: plan.assets ?? 'web', mode: 'capture', query: process.env.Q ? '&' + process.env.Q : '' })
const out = []
fs.mkdirSync(plan.dir, { recursive: true })
const panel = { x: 0, y: 0, width: 1920, height: 1080 }
for (let f = plan.first; f <= plan.last; f++) {
  const got = await s.page.evaluate(async ([fr, p]) => {
    window.showcase.setDiagnostic('beauty')
    window.captionHole.set(p)
    try { await window.showcase.renderFilmFrame(fr, 'draft'); return window.captionHole.read() } finally { window.captionHole.set(null) }
  }, [f, panel])
  fs.writeFileSync(`${plan.dir}/f${f}.png`, await readCanvas(s.page))
  if (got) fs.writeFileSync(`${plan.dir}/c${f}.bin`, Buffer.from(got.cover, 'base64'))
  out.push({ frame: f, region: got ? [got.x, got.y, got.width, got.height] : null })
  if (out.length % 12 === 0) console.log('at', f)
}
fs.writeFileSync(plan.dir + '/frames.json', JSON.stringify(out))
console.log('FRAMES', out.length, 'PROBLEMS', s.problems.length, JSON.stringify(s.problems.slice(0, 4)))
await s.close()
process.exit(0)
