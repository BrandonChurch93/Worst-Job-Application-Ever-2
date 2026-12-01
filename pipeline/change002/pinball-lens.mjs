// node pipeline/change002/pinball-lens.mjs [--from F] [--to F] [--first N]: how far the film's lens travels from each film frame to the next, in page pixels, and how far the place it looks at does, with the clear ball's place in the picture, so a jolt in a camera move is a number.
import { args, config } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const fps = config().film.fps
const first = Number(a.first ?? 4758)
const from = Number(a.from ?? 6545)
const to = Number(a.to ?? 6565)
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { seenAt } = await load('/src/pages/step3/show.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let was = null
const eyes = []
const looks = []
const edges = []
for (let f = from - 1; f <= to; f++) {
  const frame = stage.frameAt((f - first) / fps)
  const v = stage.page.camera('film', (f - first) / fps)
  const ball = frame.list.find((s) => s.id === 'ball.clear')
  if (was && v) {
    eyes.push(Math.round(Math.hypot(v.eye[0] - was.eye[0], v.eye[1] - was.eye[1], v.eye[2] - was.eye[2])))
    looks.push(Math.round(Math.hypot(v.target[0] - was.target[0], v.target[1] - was.target[1], v.target[2] - was.target[2])))
    edges.push(ball ? Math.round(seenAt(v, ball.x + ball.w / 2, ball.y + ball.h / 2, ball.z0 + ball.w / 2)[1]) : -1)
  }
  was = v
}
console.log(`frames ${from} to ${to}`)
console.log(`lens travel, px a frame: ${eyes.join(' ')}`)
console.log(`look travel, px a frame: ${looks.join(' ')}`)
console.log(`ball from the picture's nearest edge, px: ${edges.join(' ')}`)
let worst = 0
for (let i = 1; i < eyes.length; i++) worst = Math.max(worst, Math.max(eyes[i], eyes[i - 1]) / Math.max(1, Math.min(eyes[i], eyes[i - 1])))
console.log(`largest step against its neighbour: ${worst.toFixed(2)}`)
await close()
