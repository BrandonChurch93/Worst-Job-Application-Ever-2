// PINBALL SCENE, THE LENS KIT (pin_lens). Small sums for the lens, in the table's own measure: balls, x across from the table's left edge, y down the page,
// z up, as src/table/layout.ts writes places. Nothing here keeps memory.
import type { CameraPose } from '../../../../stage/types'
import { project, toWorld } from '../../../../stage/camera'
import { BALL } from '../../../../table/layout'

export type V3 = [number, number, number]
// A view in balls: where the lens is, where it looks, how wide it sees (degrees, top to bottom), and, where it has them, the place it is sharp on and how
// far it is open (0 or absent: all sharp).
export interface View { eye: V3; at: V3; fov: number; sharp?: V3; open?: number }

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2])
export const unit = (a: V3): V3 => {
  const l = len(a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v))
export const smooth = (v: number): number => {
  const u = clamp01(v)
  return u * u * (3 - 2 * u)
}
// How far n is from a to b, 0 to 1, evenly; and the same, eased at both ends.
export const share = (n: number, a: number, b: number): number => (b > a ? clamp01((n - a) / (b - a)) : n >= b ? 1 : 0)
export const eased = (n: number, a: number, b: number): number => smooth(share(n, a, b))
export const mixView = (a: View, b: View, k: number): View => {
  const out: View = { eye: mix3(a.eye, b.eye, k), at: mix3(a.at, b.at, k), fov: mix(a.fov, b.fov, k) }
  const sa = a.sharp ?? a.at
  const sb = b.sharp ?? b.at
  out.sharp = mix3(sa, sb, k)
  out.open = mix(a.open ?? 0, b.open ?? 0, k)
  return out
}

// The view as the stage takes it: page pixels, z up.
export const poseOf = (v: View): CameraPose => {
  const eye = toWorld(v.eye[0] * BALL, v.eye[1] * BALL, v.eye[2] * BALL)
  const target = toWorld(v.at[0] * BALL, v.at[1] * BALL, v.at[2] * BALL)
  const out: CameraPose = { eye, target, up: [0, 0, 1], fov: v.fov }
  if (v.open && v.open > 0) {
    const s = v.sharp ?? v.at
    const w = toWorld(s[0] * BALL, s[1] * BALL, s[2] * BALL)
    const f = unit(sub(target, eye))
    out.focus = Math.max(BALL, dot(sub(w, eye), f))
    out.aperture = v.open
  }
  return out
}

// Where a place of the table falls in the picture of a view: x from 0 at the left edge to 1 at the right, y from 0 at the top to 1 at the bottom, and how
// tall a ball there is, as a share of the picture's height. `ahead` is false behind the lens.
export const seen = (v: View, p: V3): { x: number; y: number; ball: number; ahead: boolean } => {
  const q = project(poseOf(v), toWorld(p[0] * BALL, p[1] * BALL, p[2] * BALL), 16, 9)
  return { x: q.x / 16, y: q.y / 9, ball: (BALL * q.pxPerUnit) / 9, ahead: q.depth > 0 }
}

// Where to look from `eye` so that the place p falls at (sx, sy) of the picture (0 to 1 across, 0 to 1 down), the lens upright. A few rounds of a plain
// sum; no memory.
export const aim = (eye: V3, p: V3, sx: number, sy: number, fov: number): V3 => {
  const t = Math.tan((fov * Math.PI) / 360)
  const tx = (sx - 0.5) * 2 * t * (16 / 9)
  const ty = (0.5 - sy) * 2 * t
  const d0 = sub(p, eye)
  const dist = len(d0)
  const d = unit([d0[0], -d0[1], d0[2]])
  let f: V3 = d
  for (let i = 0; i < 8; i++) {
    const r = unit([f[1], -f[0], 0])
    const u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    const k = dot(d, f)
    f = unit(sub(d, mul(add(mul(r, tx), mul(u, ty)), k)))
  }
  return [eye[0] + f[0] * dist, eye[1] - f[1] * dist, eye[2] + f[2] * dist]
}
