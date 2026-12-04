// SCRATCH (never committed): Thursday's played frame as the committed tree draws it with every scene off: lens, his place, the drain rail; and the picture.
import crypto from 'node:crypto'
import fs from 'node:fs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
const n = Number(process.argv[2] ?? 5334)
const out = process.argv[3]
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  const r = await session.page.evaluate(async ([f]) => {
    window.showcase.setDiagnostic('beauty')
    await window.showcase.renderFilmFrame(f, 'draft')
    const st = window.showcase.filmState(f)
    const tb = window.showcase.tableState()
    const info = window.showcase.info ? window.showcase.info() : null
    return { scenes: window.showcase.scenes().map((s) => s.id), st, rails: tb.rails, openings: tb.openings?.length, info }
  }, [n])
  const png = await readCanvas(session.page)
  if (out) fs.writeFileSync(out, png)
  console.log(JSON.stringify(r).slice(0, 6000))
  console.log('film frame', n, '| bytes', png.length, '| sha256', crypto.createHash('sha256').update(png).digest('hex'))
} finally { await session.close() }
