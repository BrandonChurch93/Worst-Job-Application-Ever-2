const R = process.env.R ?? '/tmp/cc_j97/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const [out, box, ...spans] = process.argv.slice(2)
const [px, py, pw, ph] = box.split(',').map(Number)
const frames = spans.flatMap((s) => { const [a, b] = s.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i) })
const s = await openSession({ format: 'preview', assets: 'web', mode: 'capture', query: process.env.Q ? '&' + process.env.Q : '' })
const rows = []
for (const f of frames) {
  const got = await s.page.evaluate(async ([fr, p]) => {
    window.showcase.setDiagnostic('beauty')
    window.captionHole.set(p)
    try { await window.showcase.renderFilmFrame(fr, 'draft'); return window.captionHole.read() } finally { window.captionHole.set(null) }
  }, [f, { x: px, y: py, width: pw, height: ph }])
  rows.push({ frame: f, got })
  if (rows.length % 20 === 0) console.log('at', f)
}
fs.writeFileSync(out, JSON.stringify(rows))
console.log('FRAMES', rows.length, 'with a cover read', rows.filter((r) => r.got).length, 'PROBLEMS', s.problems.length)
await s.close()
process.exit(0)
