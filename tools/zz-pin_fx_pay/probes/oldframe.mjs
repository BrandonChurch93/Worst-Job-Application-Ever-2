// Draws frames of Thursday's film with every scene switched off, and says each one's sha256. The switch file is put back as it was.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
const root = process.cwd()
const { openSession, readCanvas } = await import(path.join(root, 'tools/lib/capture.mjs'))
const file = path.join(root, 'src/film-order.json')
const was = fs.readFileSync(file, 'utf8')
const committed = JSON.parse(was).scenes ?? {}
const settings = JSON.parse(fs.readFileSync(path.join(root, 'tools/scenes/thursday.json'), 'utf8'))
const scenes = Object.fromEntries(Object.entries({ ...committed, ...(settings.scenes ?? {}) }).map(([k, v]) => [k, { ...v, on: false }]))
const back = () => fs.writeFileSync(file, was)
process.on('exit', back)
fs.writeFileSync(file, JSON.stringify({ ...settings, scenes }, null, 2) + '\n')
const frames = process.argv[2].split(',').map(Number)
const out = process.argv[3]
fs.mkdirSync(out, { recursive: true })
for (const f of frames) {
  const s = await openSession({ format: 'preview', assets: 'full' })
  await s.page.evaluate(async ([n, t]) => { window.showcase.setDiagnostic('beauty'); await window.showcase.renderFilmFrame(n, t) }, [f, 'draft'])
  const png = await readCanvas(s.page)
  fs.writeFileSync(path.join(out, `f${String(f).padStart(6, '0')}.png`), png)
  console.log(f, crypto.createHash('sha256').update(png).digest('hex'))
  await s.close()
}
process.exit(0)
