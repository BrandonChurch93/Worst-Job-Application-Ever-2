// node pipeline/change002/fx-hash.mjs --frames a,b,c [--tier draft] --out FILE: scratch only, never committed. The sha256 of the picture of each old film frame, as the tree stands.
import fs from 'node:fs'
import crypto from 'node:crypto'
import { args, at, readJson } from '../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
const a = args()
// Thursday's settings are laid over the switch file with every scene's switch as committed (off), and the file is put back when the run ends.
const file = at('src', 'film-order.json')
const was = fs.readFileSync(file, 'utf8')
const settings = readJson(at('tools', 'scenes', 'thursday.json'))
const scenes = { ...(JSON.parse(was).scenes ?? {}), ...(settings.scenes ?? {}) }
if (Object.values(scenes).some((v) => v.on)) { console.error('a switch is on'); process.exit(1) }
process.on('exit', () => fs.writeFileSync(file, was))
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1))
fs.writeFileSync(file, JSON.stringify({ ...settings, scenes }, null, 2) + '\n')
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const rows = []
for (const f of String(a.frames).split(',').map(Number)) {
  const t0 = Date.now()
  await session.page.evaluate(async ([n, t]) => { await window.showcase.renderFilmFrame(n, t) }, [f, String(a.tier ?? 'draft')])
  const png = await readCanvas(session.page)
  if (a.save) { fs.mkdirSync(String(a.save), { recursive: true }); fs.writeFileSync(`${a.save}/f${f}.png`, png) }
  rows.push(`${f} ${crypto.createHash('sha256').update(png).digest('hex')} ${png.length}`)
  console.log(`  ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  console.log(rows[rows.length - 1])
}
fs.writeFileSync(String(a.out), rows.join('\n') + '\n')
await session.close()
