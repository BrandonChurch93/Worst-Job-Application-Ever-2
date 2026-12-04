import fs from 'node:fs'
const R = '/home/user/workspace/wjae/'
const { openSession, readCanvas } = await import(R + 'tools/lib/capture.mjs')
const sharp = (await import('node:module')).createRequire(R + 'package.json')('sharp')
const [from, to] = process.argv.slice(2).map(Number)
const session = await openSession({ format: 'preview', assets: 'web', mode: 'capture' })
const panel = { x: 24, y: 24, width: 1872, height: 1032 }
try {
  for (let f = from; f <= to; f++) {
    const t0 = Date.now()
    const got = await session.page.evaluate(async ([f, p]) => {
      window.showcase.setDiagnostic('beauty')
      window.captionHole.set(p)
      try {
        await window.showcase.renderFilmFrame(f, 'draft')
        return window.captionHole.read()
      } finally {
        window.captionHole.set(null)
      }
    }, [f, panel])
    fs.writeFileSync(`/tmp/sess/G6p/frame-${f}.png`, await readCanvas(session.page))
    if (got) {
      const cover = Buffer.from(got.cover, 'base64')
      await sharp(cover, { raw: { width: got.width, height: got.height, channels: 1 } }).png().toFile(`/tmp/sess/G6p/cover-${f}.png`)
      fs.writeFileSync(`/tmp/sess/G6p/cover-${f}.json`, JSON.stringify({ x: got.x, y: got.y, width: got.width, height: got.height }))
    }
    console.log(f, got ? `${got.x} ${got.y} ${got.width} ${got.height}` : 'no cover', Date.now() - t0, 'ms')
  }
  if (session.problems.length) console.log('page said:', session.problems.join('; '))
} finally {
  await session.close()
}
