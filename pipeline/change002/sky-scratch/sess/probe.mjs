const R = process.env.R ?? '/tmp/cc_j97/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const s = await openSession({ format: 'preview', assets: 'web', mode: 'capture', query: process.env.Q ? '&' + process.env.Q : '' })
const out = []
for (const b of plan.boxes) {
  const frames = Array.from({ length: b.last - b.first + 1 }, (_, i) => b.first + i)
  const panel = { x: b.x * 2, y: b.y * 2, width: b.w * 2, height: b.h * 2 }
  const met = await s.page.evaluate(([fr, p]) => window.captionHole.probe(fr, p), [frames, panel])
  console.log('PROBE', b.name, 'frames', frames.length, 'met', met.length, met.length ? met[0] + ' to ' + met[met.length - 1] : '')
  const ring = { x: (b.x - 12) * 2, y: (b.y - 12) * 2, width: (b.w + 24) * 2, height: (b.h + 24) * 2 }
  const met12 = await s.page.evaluate(([fr, p]) => window.captionHole.probe(fr, p), [frames, ring])
  console.log('PROBE12', b.name, 'met within 12 px', met12.length, met12.length ? met12[0] + ' to ' + met12[met12.length - 1] : '')
  const pick = met12.filter((_, i) => i % b.step === 0 || i === met12.length - 1)
  const drawn = []
  for (const f of [...new Set(pick)]) {
    const got = await s.page.evaluate(async ([fr, p]) => {
      window.showcase.setDiagnostic('beauty')
      window.captionHole.set(p)
      try { await window.showcase.renderFilmFrame(fr, 'draft'); return window.captionHole.read() } finally { window.captionHole.set(null) }
    }, [f, ring])
    let near = 0, inside = 0
    if (got) {
      const cover = Buffer.from(got.cover, 'base64')
      for (let y = 0; y < got.height; y++) for (let x = 0; x < got.width; x++) if (cover[y * got.width + x] > 0) { const X = got.x + x, Y = got.y + y; if (X >= Math.floor(b.x - 12) && X < Math.ceil(b.x + b.w + 12) && Y >= Math.floor(b.y - 12) && Y < Math.ceil(b.y + b.h + 12)) near++; if (X >= Math.floor(b.x) && X < Math.ceil(b.x + b.w) && Y >= Math.floor(b.y) && Y < Math.ceil(b.y + b.h)) inside++ }
    }
    drawn.push({ frame: f, near, inside, region: got ? [got.x, got.y, got.width, got.height] : null })
    console.log('DRAWN', b.name, f, 'px within 12 px of the box', near, 'inside the box', inside)
  }
  out.push({ name: b.name, first: b.first, last: b.last, met, met12, drawn })
  fs.writeFileSync(plan.out, JSON.stringify(out))
}
console.log('PROBLEMS', s.problems.length)
await s.close()
process.exit(0)
