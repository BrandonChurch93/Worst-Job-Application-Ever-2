// node pipeline/change002/pinball-arrow.mjs [--from S] [--to S] [--over PX]: how far the arrow is from the middle of the drawn ball on every step of the film between two film seconds, in px; prints the steps over a bound and the largest.
import { args } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const from = Number(a.from ?? 0)
const to = Number(a.to ?? 42)
const over = Number(a.over ?? 1.2)
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
const BALL = config.table.ballPx
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let most = [0, 0]
while (!stage.finished && stage.time < to) {
  stage.advance(1)
  if (stage.time < from) continue
  const c = stage.cursor.pose()
  if (!c.inBall) continue
  const list = []
  stage.page.draw(list)
  const d = list.find((x) => x.id === 'ball.clear')
  if (!d) continue
  const off = [c.x - (d.x + d.w / 2), c.y - (d.y + d.h / 2), c.z + 1 - d.z0]
  const far = Math.hypot(...off)
  if (far > most[0]) most = [far, stage.time]
  if (far > over) console.log(`${stage.time.toFixed(4)} off ${far.toFixed(3)} px: ${off.map((v) => v.toFixed(2)).join(' ')}; ${c.acting}`)
}
console.log(`largest ${most[0].toFixed(3)} px at ${most[1].toFixed(4)} s`)
await close()
