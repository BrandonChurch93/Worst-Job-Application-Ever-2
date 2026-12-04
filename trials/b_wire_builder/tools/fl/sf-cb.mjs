// scratch, never committed
import fs from 'node:fs'
import path from 'node:path'
import { args } from '/tmp/wjae-j13/tools/lib/paths.mjs'
import { openSession, readCanvas } from '/tmp/wjae-j13/tools/lib/capture.mjs'
const a = args()
const frames = String(a.frames).split(',').map(Number)
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const n of frames) {
    await session.page.evaluate(async ([f, t]) => {
      window.showcase.setDiagnostic('beauty')
      await window.showcase.renderFilmFrame(f, t)
    }, [n, String(a.tier ?? 'draft')])
    fs.writeFileSync(path.join(out, `f${String(n).padStart(6, '0')}.png`), await readCanvas(session.page))
    console.log('drew', n)
  }
} finally {
  await session.close()
}
process.exit(0)
