// One frame of the film with every scene's switch AS COMMITTED (the pinball scene off), and its sha256.
// usage: node probe/off.mjs REPO FRAME[,FRAME] OUTDIR
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
const [repo, list, out] = process.argv.slice(2)
const { openSession, readCanvas } = await import(path.join(repo, 'tools/lib/capture.mjs'))
const order = JSON.parse(fs.readFileSync(path.join(repo, 'src/film-order.json'), 'utf8'))
console.log('switches as committed:', JSON.stringify(Object.fromEntries(Object.entries(order.scenes ?? {}).map(([k, v]) => [k, v.on]))))
fs.mkdirSync(out, { recursive: true })
for (const f of list.split(',').map(Number)) {
  const session = await openSession({ format: 'preview', assets: 'full' })
  try {
    const on = await session.page.evaluate(() => window.showcase.scenes().map((s) => s.id))
    await session.page.evaluate(async ([n, t]) => { window.showcase.setDiagnostic('beauty'); await window.showcase.renderFilmFrame(n, t) }, [f, 'draft'])
    const png = await readCanvas(session.page)
    fs.writeFileSync(path.join(out, `f${String(f).padStart(6, '0')}.png`), png)
    console.log(`frame ${f}: scenes on in the built site [${on.join(', ')}]; sha256 ${createHash('sha256').update(png).digest('hex')}; ${png.length} bytes`)
  } finally { await session.close() }
}
process.exit(0)
