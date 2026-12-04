// Scratch probe (never wired): where the Street's lift door (the old hardware's orange scoop) stands in the picture through the cell's lens.
import { lens } from '../s04/lens'
import { project, toWorld } from '../../../stage/camera'
import { BALL, COLS, TIER_Y, floorZ, table } from '../../../table/layout'
const door = table.openings.find((o) => o.id === 'street.lift.door')!
const y0 = Math.min(door.a[1], door.b[1]), y1 = Math.max(door.a[1], door.b[1])
const from = Number(process.argv[2]), to = Number(process.argv[3])
const rows: unknown[] = []
for (let n = from; n <= to; n++) {
  const pose = lens({ n } as never)
  if (!pose) continue
  const P = (x: number, y: number, up: number): { x: number; y: number } => project(pose, toWorld(x, y, floorZ(2) * BALL + up) as [number, number, number], 960, 540)
  const x = door.a[0] * BALL
  // the hood's outer corners (10 pixels past each end, 88 high) and the flap's middle (bulging 20 into the tier, 40 up)
  const c = [P(x + 11, y0 * BALL - 10, 88), P(x + 11, y1 * BALL + 10, 88), P(x + 11, y0 * BALL - 10, 0.4), P(x + 11, y1 * BALL + 10, 0.4)]
  const mid = P(x + 27, ((y0 + y1) / 2) * BALL, 35)
  rows.push({ n, mid: [mid.x, mid.y], c: c.map((q) => [Math.round(q.x), Math.round(q.y)]) })
}
console.log(JSON.stringify({ door: [door.a, door.b], left: COLS.left, tierY: TIER_Y[2], rows }))
