// node pipeline/change002/pinball-lists.mjs [--first N] [--frames N] [--out FILE]: one line for each frame of the pinball's film with a number made of everything the frame draws, so two trees can be compared frame by frame without a render. `--first` is the film frame the scene starts on, `--frames` how many frames it has.
import crypto from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { args, config } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const fps = config().film.fps
const first = Number(a.first ?? 4758)
const frames = Number(a.frames ?? 2520)
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const lines = []
for (let f = 0; f < frames; f++) {
  const frame = stage.frameAt(f / fps)
  lines.push(`${first + f} ${crypto.createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0, 16)}`)
}
writeFileSync(String(a.out ?? '/tmp/lists.txt'), lines.join('\n') + '\n')
console.log(`${lines.length} frames, ${crypto.createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 16)}`)
await close()
