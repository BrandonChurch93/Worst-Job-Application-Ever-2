// STAND-IN LENS of sequence 4 (pin_s04), for drawing the span before pin_lens's s04/lens.ts is there. The lens file is pin_lens's: this file is laid
// over src/scenes/pinball/s04/lens.ts in the working tree for a draw and is NEVER committed there. Views by the lens notes 1 and 2: `rail` (4.1),
// `coil` (4.2, fixed), view 13 the Street from the side, drifting with him (from the coil's foot), view 14 near and low at the right flipper (from
// cut.near), view 15 over his shoulder up the table at HQ (from cut.shoulder), thrown after him into `rail` at click.3.
import type { Lens } from '../contract'
import { ballAt, frameOf } from '../kit/standin-s04-take'
import { F2, Y2, hqDoor, look, mixLens, type V3 } from '../kit/standin-s04'

const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const rail = (n: number) => {
  const b = ballAt(n), s = Math.hypot(b.vx, b.vy) || 1, d = [b.vx / s, b.vy / s]
  return look([b.x - d[0]! * 2.8, b.y - d[1]! * 2.8, b.z + 3.6], [b.x + d[0]! * 2.4, b.y + d[1]! * 2.4, b.z + 0.5], 40)
}
export const lens: Lens = (at) => {
  const n = at.n, f = frameOf, b = ballAt(n)
  if (n < f('coilIn')) return rail(n)
  if (n < f('coilOut')) return look([11.2, Y2 + 10.6, F2 + 6.5], [15.1, Y2 + 5.6, F2 + 2.4], 34)
  if (n < f('shot4.4')) { const c: V3 = [b.x * 0.7 + 2.85, b.y * 0.7 + (Y2 + 6) * 0.3, F2 + 0.5]; return look([c[0] + 1.2, c[1] + 7.5, c[2] + 6.2], c, 34) }
  if (n < f('shot4.5')) return look([14.9, Y2 + 8.0, F2 + 1.5], [10.3, Y2 + 10.3, F2 + 0.2], 40)
  const hold = ballAt(f('click3') - 1), away = Math.hypot(hold.x - hqDoor[0], hold.y - hqDoor[1])
  const shoulder = look([hold.x + ((hold.x - hqDoor[0]) / away) * 2.3 + 0.9, hold.y + ((hold.y - hqDoor[1]) / away) * 2.3, hold.z + 1.9], [hold.x * 0.55 + hqDoor[0] * 0.45, hold.y * 0.55 + hqDoor[1] * 0.45, F2 + 0.6], 42)
  if (n < f('click3')) return shoulder
  return mixLens(shoulder, rail(n), clamp((n - f('click3')) / 12))
}
