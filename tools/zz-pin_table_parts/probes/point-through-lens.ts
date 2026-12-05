// Scratch probe (never wired): a place of the table (balls) in the picture of a lens given in the stage's units.
import { BALL } from '../../../table/layout'
import { project, toWorld } from '../../../stage/camera'
const a = process.argv.slice(2).map(Number)
const pose: any = { eye: [a[0], a[1], a[2]], target: [a[3], a[4], a[5]], up: [0, 0, 1], fov: a[6] }
for (let i = 7; i + 2 < a.length; i += 3) {
  const q = project(pose, toWorld(a[i]! * BALL, a[i + 1]! * BALL, a[i + 2]! * BALL), 960, 540)
  console.log(a[i], a[i + 1], a[i + 2], '->', q.x.toFixed(0), q.y.toFixed(0), 'depth', (q.depth / BALL).toFixed(1), 'a ball there', (q.pxPerUnit * BALL).toFixed(0))
}
