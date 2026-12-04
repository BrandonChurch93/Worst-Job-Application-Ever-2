// scratch, never committed: scratch-frames.mjs with the page's problems and the state of the drawing context printed after each frame
import fs from 'node:fs'
import path from 'node:path'
import { args } from './tools/lib/paths.mjs'
import { openSession, readCanvas } from './tools/lib/capture.mjs'
const a = args()
const frames = String(a.frames).split(',').map(Number)
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
let seen = 0
try {
  for (const n of frames) {
    const t0 = Date.now()
    await session.page.evaluate(async ([f, t]) => {
      window.showcase.setDiagnostic('beauty')
      await window.showcase.renderFilmFrame(f, t)
    }, [n, String(a.tier ?? 'draft')])
    const png = await readCanvas(session.page)
    const st = await session.page.evaluate(() => {
      const c = document.getElementById('stage')
      let lost = 'unknown'
      try { const g = c.getContext('webgl2') || c.getContext('webgl'); lost = g ? g.isContextLost() : 'no context handed back' } catch (e) { lost = 'threw ' + e.message }
      const m = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : -1
      return { w: c.width, h: c.height, lost, heapMB: m, canvases: document.querySelectorAll('canvas').length }
    })
    if (png.length < 20000 || String(a.keep ?? '') === 'all') fs.writeFileSync(path.join(out, `f${String(n).padStart(6, '0')}.png`), png)
    console.log('drew', n, 'png bytes', png.length, 'ms', Date.now() - t0, JSON.stringify(st))
    for (const p of session.problems.slice(seen)) console.log('  PROBLEM after', n, ':', String(p).slice(0, 600))
    seen = session.problems.length
  }
} finally {
  await session.close()
}
process.exit(0)
