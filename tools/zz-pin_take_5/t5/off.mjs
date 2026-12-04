// SCRATCH (never committed): one frame of the old film drawn with the tree as it is committed (every scene off), and its sha256.
import crypto from 'node:crypto'
import fs from 'node:fs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
const n = Number(process.argv[2] ?? 3000)
const out = process.argv[3]
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  const scenes = await session.page.evaluate(() => window.showcase.scenes())
  await session.page.evaluate(async ([f, t]) => { window.showcase.setDiagnostic('beauty'); await window.showcase.renderFilmFrame(f, t) }, [n, 'draft'])
  const png = await readCanvas(session.page)
  fs.writeFileSync(out, png)
  console.log('scenes switched on:', scenes.map((s) => s.id).join(',') || 'none', '| film frame', n, '| bytes', png.length, '| sha256', crypto.createHash('sha256').update(png).digest('hex'))
} finally { await session.close() }
