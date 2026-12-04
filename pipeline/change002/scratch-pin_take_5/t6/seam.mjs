// SCRATCH (never committed): the seam's state, exact: the scene's last frames and Thursday's first, Thursday's settings on, the pinball scene on.
// Lays src/film-order.json for the run as tools/scene-frames.mjs does and puts it back as it was, however the run ends.
import crypto from 'node:crypto'
import fs from 'node:fs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
const file = 'src/film-order.json'
const was = fs.readFileSync(file, 'utf8')
const back = () => fs.writeFileSync(file, was)
process.on('exit', back)
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1))
const settings = JSON.parse(fs.readFileSync('tools/scenes/thursday.json', 'utf8'))
const committed = JSON.parse(was).scenes ?? {}
const on = process.argv[2] === 'on'
const scenes = Object.fromEntries(Object.entries({ ...committed, ...(settings.scenes ?? {}) }).map(([k, v]) => [k, { ...v, on: k === 'pinball' ? on : v.on }]))
fs.writeFileSync(file, JSON.stringify({ ...settings, scenes }, null, 2) + '\n')
const rel = process.argv[3].split(',').map(Number)   // frames counted from the scene's first frame (on) or film frames (off)
const draw = (process.argv[4] ?? '').split(',').filter(Boolean).map(Number)
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  const sc = await session.page.evaluate(() => window.showcase.scenes())
  const first = on ? sc.find((s) => s.id === 'pinball').first : 0
  console.log('scenes', JSON.stringify(sc.map((s) => ({ id: s.id, first: s.first, frames: s.frames }))))
  for (const r of rel) {
    const s = await session.page.evaluate((f) => { const s = window.showcase.filmState(f); return { beat: s.beat, camera: s.camera, cursor: s.cursor } }, first + r)
    console.log(r, first + r, JSON.stringify(s))
  }
  for (const r of draw) {
    await session.page.evaluate(async (f) => { window.showcase.setDiagnostic('beauty'); await window.showcase.renderFilmFrame(f, 'draft') }, first + r)
    const png = await readCanvas(session.page)
    fs.writeFileSync(`out/t6/seam-${on ? 'on' : 'off'}-${r}.png`, png)
    console.log('drawn', r, first + r, png.length, crypto.createHash('sha256').update(png).digest('hex').slice(0, 16))
  }
} finally { await session.close() }
