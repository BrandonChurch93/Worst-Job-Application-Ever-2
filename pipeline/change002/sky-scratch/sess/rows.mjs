const R = process.env.R ?? '/tmp/cc_j97/'
const { openSession, readCanvas } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const { createRequire } = await import('node:module')
const sharp = createRequire(R + 'package.json')('sharp')
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const s = await openSession({ format: 'preview', assets: plan.assets ?? 'full', mode: 'capture', query: process.env.Q ? '&' + process.env.Q : '' })
const out = []
for (const job of plan.jobs) {
  const panel = { x: job.x * 2, y: 0, width: job.w * 2, height: 1080 }
  for (let f = job.first; f <= job.last; f++) {
    const got = await s.page.evaluate(async ([fr, p]) => {
      window.showcase.setDiagnostic('beauty')
      window.captionHole.set(p)
      try { await window.showcase.renderFilmFrame(fr, 'draft'); return window.captionHole.read() } finally { window.captionHole.set(null) }
    }, [f, panel])
    const png = await readCanvas(s.page)
    if (job.keep?.includes(f)) fs.writeFileSync(`/tmp/sess/K/${plan.tag}-f${f}.png`, png)
    const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    const x0 = Math.floor(job.x), x1 = Math.ceil(job.x + job.w)
    const cover = got ? Buffer.from(got.cover, 'base64') : null
    const him = [], mark = []
    for (let y = 0; y < info.height; y++) {
      let h = 0, m = 0
      for (let x = x0; x < x1; x++) {
        const c = cover && y >= got.y && y < got.y + got.height && x >= got.x && x < got.x + got.width ? cover[(y - got.y) * got.width + x - got.x] : 0
        const j = (y * info.width + x) * 3, r = data[j], g = data[j + 1], b = data[j + 2]
        if (c > 0) h++
        else if ((r + g + b) / 3 < 170 || Math.max(r, g, b) - Math.min(r, g, b) > 40) m++
      }
      him.push(h); mark.push(m)
    }
    const inBox = {}
    let bx0 = 1e9, bx1 = -1, by0 = 1e9, by1 = -1
    if (cover) for (let y = 0; y < got.height; y++) for (let x = 0; x < got.width; x++) if (cover[y * got.width + x] > 0) { const X = got.x + x, Y = got.y + y; bx0 = Math.min(bx0, X); bx1 = Math.max(bx1, X); by0 = Math.min(by0, Y); by1 = Math.max(by1, Y) }
    for (const b of job.boxes ?? []) {
      if (f < b.first || f > b.last) continue
      let n = 0, near = 0, other = 0
      for (let y = Math.max(0, Math.floor(b.y - 12)); y < Math.min(info.height, Math.ceil(b.y + b.h + 12)); y++) for (let x = Math.max(0, Math.floor(b.x - 12)); x < Math.min(info.width, Math.ceil(b.x + b.w + 12)); x++) {
        const c = cover && y >= got.y && y < got.y + got.height && x >= got.x && x < got.x + got.width ? cover[(y - got.y) * got.width + x - got.x] : 0
        const inside = x >= Math.floor(b.x) && x < Math.ceil(b.x + b.w) && y >= Math.floor(b.y) && y < Math.ceil(b.y + b.h)
        const j = (y * info.width + x) * 3, r = data[j], g = data[j + 1], bl = data[j + 2]
        if (c > 0) { near++; if (inside) n++ } else if (inside && ((r + g + bl) / 3 < 170 || Math.max(r, g, bl) - Math.min(r, g, bl) > 40)) other++
      }
      inBox[b.name] = { him: n, himNear: near, other }
    }
    out.push({ name: job.name, frame: f, region: got ? [got.x, got.y, got.width, got.height] : null, x0, x1, him, mark, bbox: bx1 < 0 ? null : [bx0, by0, bx1, by1], inBox })
    if (out.length % 25 === 0) console.log('at', f)
  }
  fs.writeFileSync(plan.out.replace('.json', '-' + job.name + '.json'), JSON.stringify(out.filter((r) => r.name === job.name)))
  console.log('JOB', job.name, 'written')
}
fs.writeFileSync(plan.out, JSON.stringify(out))
console.log('FRAMES', out.length, 'PROBLEMS', s.problems.length, JSON.stringify(s.problems.slice(0, 4)))
await s.close()
process.exit(0)
