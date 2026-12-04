import { project } from './src/stage/camera'
import { BALL } from './src/table/layout'
import { glassOf } from './src/scenes/pinball/kit/poses-2'
import { lens } from './src/scenes/pinball/s02/lens'
import { ballAt } from './src/scenes/pinball/s02/table'
import { CUPS } from './src/pages/step3/storm'
console.log('cups', JSON.stringify((CUPS as any).at ?? Object.keys(CUPS)))
let p: any = null
for (let n = 354; n <= 384; n += 6) {
  const pose = lens({ n } as never)! as any, b = ballAt(n) as any, g = glassOf(b), q = project(pose, g.at as never, 16, 9)
  const sp = Math.hypot(b.vx ?? 0, b.vy ?? 0)
  const dx = p ? (q.x / 16 - p.x) : 0, dy = p ? (q.y / 9 - p.y) : 0
  console.log(n, 'table', (b.x / BALL).toFixed(2), (b.y / BALL).toFixed(2), 'z', (b.z / BALL).toFixed(2), 'speed', (sp / BALL).toFixed(3), '| screen', (q.x / 16).toFixed(3), (q.y / 9).toFixed(3), 'size', ((BALL * q.pxPerUnit) / 9).toFixed(3), '| moved', Math.hypot(dx * 16 / 9, dy).toFixed(3))
  p = { x: q.x / 16, y: q.y / 9 }
}
