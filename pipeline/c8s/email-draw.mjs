// node pipeline/c8s/email-draw.mjs <tag> <query> <frames> [tier]: whole frames of the film, by film frame number, kept one PNG each in out/work/email/<tag>/.
// <query> is what is added to the page's address ("-" for nothing, "email=one" for the one-field trial of change note 012); <frames> is a list such as 1218:1320:6,1400 (from:to:every).
import fs from 'node:fs'
import { at } from '../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'

const [tag, query, spec, tier = 'draft'] = process.argv.slice(2)
const frames = []
for (const part of spec.split(',')) {
  const [a, b, c] = part.split(':').map(Number)
  if (b === undefined) frames.push(a)
  else for (let f = a; f <= b; f += c ?? 1) frames.push(f)
}
// Always in rising order, each frame once: a frame drawn after a later one in the same session keeps what the later one hid (MEASURED December 2: the caps the slab throws stayed away on 1680 when 1962 was drawn first)
frames.sort((a, b) => a - b)
for (let i = frames.length - 1; i > 0; i--) if (frames[i] === frames[i - 1]) frames.splice(i, 1)
const dir = at('out', 'work', 'email', tag)
fs.mkdirSync(dir, { recursive: true })
const session = await openSession({ format: 'hd', assets: 'full', query: query === '-' ? '' : `&${query}` })
if (process.env.EMAIL_LOG) session.page.on('console', (m) => { if (m.text().startsWith(process.env.EMAIL_LOG)) console.log(m.text()) })
let drawn = 0
let kept = 0
for (const frame of frames) {
  const file = `${dir}/f${String(frame).padStart(5, '0')}.png`
  if (fs.existsSync(file)) { kept++; continue }
  await session.page.evaluate(async ([n, t]) => {
    window.showcase.setDiagnostic('beauty')
    await window.showcase.renderFilmFrame(n, t)
  }, [frame, tier])
  fs.writeFileSync(file, await readCanvas(session.page))
  drawn++
}
const problems = session.problems?.filter((p) => !/INEFFECTIVE_DYNAMIC_IMPORT/.test(p)) ?? []
if (kept) console.log(`email-draw: WARNING: ${kept} frames were already in ${dir} from an earlier draw and were NOT drawn again; use a fresh tag`)
console.log(`email-draw: ${drawn} of ${frames.length} frames drawn at the ${tier} tier into ${dir}${problems.length ? `; page problems: ${problems.slice(0, 3).join(' | ')}` : ''}`)
await session.close()
