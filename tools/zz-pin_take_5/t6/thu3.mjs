// SCRATCH (never committed): the old film's frames (every scene off, committed tree): picture + state, several frames in one session.
import crypto from 'node:crypto'
import fs from 'node:fs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
const frames = process.argv.slice(2).map(Number)
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  for (const f of frames) {
    const r = await session.page.evaluate(async ([f]) => {
      window.showcase.setDiagnostic('beauty')
      await window.showcase.renderFilmFrame(f, 'draft')
      const s = window.showcase.filmState(f)
      return { beat: s.beat, camera: s.camera, cursor: s.cursor, keys: Object.keys(s) }
    }, [f])
    const png = await readCanvas(session.page)
    fs.writeFileSync(`out/t6/thu-${f}.png`, png)
    console.log(f, JSON.stringify(r).slice(0, 1500))
    console.log('file frame', f, '| bytes', png.length, '| sha256', crypto.createHash('sha256').update(png).digest('hex'))
  }
} finally { await session.close() }
