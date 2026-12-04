// scratch, never committed
import fs from 'node:fs'
import path from 'node:path'
import { args } from './tools/lib/paths.mjs'
import { openSession, readCanvas } from './tools/lib/capture.mjs'
const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  let k = 0
  for (let n = Number(a.first); n <= Number(a.last); n += Number(a.step ?? 2)) {
    const file = path.join(out, `p${String(k).padStart(5, '0')}.png`)
    k++
    if (fs.existsSync(file)) continue
    await session.page.evaluate(async ([f, t]) => {
      window.showcase.setDiagnostic('beauty')
      await window.showcase.renderFilmFrame(f, t)
    }, [n, String(a.tier ?? 'draft')])
    fs.writeFileSync(file, await readCanvas(session.page))
    if (k % 30 === 0) console.log('drew', n, new Date().toISOString())
    const free = Number(String(fs.statfsSync('/').bavail * fs.statfsSync('/').bsize / 1048576))
    if (free < 800) { console.log('stopped at', n, 'disk', free); break }
  }
} finally {
  await session.close()
}
process.exit(0)
