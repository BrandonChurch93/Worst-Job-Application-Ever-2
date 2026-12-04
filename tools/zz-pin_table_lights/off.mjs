// Draws frames of the film AS COMMITTED (no switch laid): the proof that the old film is unchanged with the scene's switch off.
import fs from 'node:fs'
import path from 'node:path'
import { args } from './lib/paths.mjs'
import { openSession, readCanvas } from './lib/capture.mjs'
const a = args()
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  fs.mkdirSync(a.out, { recursive: true })
  for (const f of String(a.frames).split(',').map(Number)) {
    await session.page.evaluate(async ([n, t]) => { window.showcase.setDiagnostic('beauty'); await window.showcase.renderFilmFrame(n, t) }, [f, 'draft'])
    fs.writeFileSync(path.join(a.out, `f${String(f).padStart(6, '0')}.png`), await readCanvas(session.page))
    console.log('drew', f)
  }
} finally { await session.close() }
process.exit(0)
