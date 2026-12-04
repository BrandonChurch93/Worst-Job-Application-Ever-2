import type { CursorPose } from '../body'
import { AXIS } from '../model/shape'

const unit = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (t: number): number => t * t * (3 - 2 * t)

// The film's flinch from a burst beside him, asked for by the page with the burst's place. Counts are film frames, which the body counts by the sim's own time, and he is one pose on each: he stands yet on the frame of the burst; over the `in` frames after it he tilts by `tilt` rad away from it about his own point and curls his tail by `curl` away from it, holds it for `hold`, and is upright again `out` frames later. His point stays where it is and his length is kept.
export const SHY = { in: 2, hold: 1, out: 3, tilt: 0.3, curl: 0.4 } as const
export const SHY_STEPS = SHY.in + SHY.hold + SHY.out

export interface Shy { ux: number; uy: number; n: number }

const sense = (ux: number, uy: number, spin: number): number => {
  const tx = -(AXIS[0] * Math.cos(spin) - AXIS[1] * Math.sin(spin))
  const ty = -(AXIS[0] * Math.sin(spin) + AXIS[1] * Math.cos(spin))
  return ux * ty - uy * tx < 0 ? -1 : 1
}

export function shiedPose(p: CursorPose, b: Shy): CursorPose {
  const n = Math.floor(b.n + 1e-6)
  const k = smooth(unit(n / SHY.in)) * (1 - smooth(unit((n - SHY.in - SHY.hold) / SHY.out)))
  if (k <= 0) return p
  const way = sense(b.ux, b.uy, p.spin)
  return { ...p, spin: p.spin + way * SHY.tilt * k, bend: p.bend - (way * SHY.curl + p.bend) * k }
}
