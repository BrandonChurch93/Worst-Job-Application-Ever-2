import fs from 'node:fs'
import path from 'node:path'
import { args, at, readJson } from '/tmp/cc_s95/tools/lib/paths.mjs'
import { openSession, readCanvas } from '/tmp/cc_s95/tools/lib/capture.mjs'
const a = args()
const file = at('src', 'film-order.json')
const was = fs.readFileSync(file, 'utf8')
const back = () => fs.writeFileSync(file, was)
process.on('exit', back)
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1))
const settings = readJson(at('tools', 'scenes', 'thursday.json'))
fs.writeFileSync(file, JSON.stringify({ ...settings, scenes: JSON.parse(was).scenes }, null, 2) + '\n')
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  const all = await session.page.evaluate(() => window.showcase.scenes())
  console.log('proof: scenes switched on in the built site: ' + JSON.stringify(all.map((s) => s.id)))
  fs.mkdirSync(a.out, { recursive: true })
  for (const f of String(a.frames).split(',').map(Number)) {
    await session.page.evaluate(async ([n, t]) => { window.showcase.setDiagnostic('beauty'); await window.showcase.renderFilmFrame(n, t) }, [f, 'draft'])
    fs.writeFileSync(path.join(a.out, `f${String(f).padStart(6, '0')}.png`), await readCanvas(session.page))
    console.log('proof: drew ' + f)
  }
} finally { await session.close() }
