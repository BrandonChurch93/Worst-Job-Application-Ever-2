import { BALL, holdOf } from '../../../table/layout'
import { project, toWorld } from '../../../stage/camera'
import { at } from '../clock'
import { lensAt } from '../kit/lens'
import { ballAt } from '../kit/path'
const hub = holdOf('corporate.revolving').c
const rows: unknown[] = []
for (let n = at('doorStrike') - 2; n <= at('doorThrow'); n++) {
  const pose = lensAt(n)!
  const b = ballAt(n)
  const p = project(pose, toWorld(b.x * BALL, b.y * BALL, (b.z + 0.5) * BALL), 960, 540)
  const h = project(pose, toWorld(hub[0] * BALL, hub[1] * BALL, 0.5 * BALL), 960, 540)
  rows.push({ n, bx: p.x, by: p.y, br: BALL * p.pxPerUnit, hx: h.x, hy: h.y, hr: BALL * h.pxPerUnit })
}
console.log(JSON.stringify(rows))
