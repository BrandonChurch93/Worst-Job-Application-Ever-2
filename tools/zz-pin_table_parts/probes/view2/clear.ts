// Scratch probe (never pushed): the least distance from his middle to the firehouse's leaf as the kit poses it, frame by frame.
import { houseDoor, leafGive } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { BALL, table } from '../../../table/layout'
import { DOOR, FIREHOUSE_DECK, MOUTH } from '../../../table/real/models/street/firehouse'
const H = table.models.find((m) => m.id === 'street.firehouse')!
const LEAF_Y = H.box[1] + H.box[3] - (FIREHOUSE_DECK.wall + DOOR.depth) / BALL
const REACH = DOOR.depth - 0.5, UNDER = 0.5, LONG = 5 * DOOR.h
type P = [number, number]
const seg = (c: P, a: P, b: P): number => { const vx = b[0] - a[0], vz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((c[0] - a[0]) * vx + (c[1] - a[1]) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(c[0] - a[0] - t * vx, c[1] - a[1] - t * vz) }
export const near = (n: number, unclamped = false): { d: number; foot: number; lean: number; tilt: number } => {
  const h = houseDoor(n)
  const b = ballAt(n)
  const c: P = [(b.y - LEAF_Y) * BALL, BALL / 2 + leafGive(n)] // forward of the slot's line, over the floor
  const x0 = H.bay?.[0] ?? H.box[0] + H.box[2] * 0.46, x1 = H.bay?.[1] ?? H.box[0] + H.box[2]
  const side = Math.max(0, x0 - b.x, b.x - x1) * BALL
  const foot = h.raise * DOOR.travel
  let f: P, dir: P, long: number
  if (h.lean > REACH) {
    const drop = unclamped ? MOUTH.h - UNDER - foot : Math.max(0, MOUTH.h - UNDER - foot)
    long = Math.hypot(h.lean, drop)
    f = [h.lean, foot]; dir = [-h.lean / long, drop / long]
  } else { f = [Math.min(REACH, h.lean), foot]; dir = [0, 1]; long = Math.min(LONG, Math.max(0, MOUTH.h - foot)) }
  const nrm: P = [-dir[1], -dir[0]] // toward the leaf's back face (the underside when it leans): local +y
  const at = (along: number, thick: number): P => [f[0] + dir[0] * along + nrm[0] * thick, f[1] + dir[1] * along + nrm[1] * thick]
  const q = [at(-1.6, -0.55), at(long, -0.55), at(long, 2.5), at(-1.6, 2.5)]
  const d = Math.min(...q.map((a, i) => seg(c, a, q[(i + 1) % 4]!)))
  return { d: Math.hypot(d, side) / BALL, foot, lean: h.lean, tilt: (Math.atan2(dir[1], -dir[0]) * 180) / Math.PI }
}
const unclamped = process.argv.includes('--unclamped')
const rows: string[] = []
for (let n = 386; n <= 456; n++) { const r = near(n, unclamped); rows.push(`${n} ${r.d.toFixed(3)} foot ${r.foot.toFixed(1)} lean ${r.lean.toFixed(1)} tilt ${r.tilt.toFixed(0)}`) }
console.log(rows.join('\n'))
