// The arrow over a seam of the film (the Builder's ruling of 7:07 PM MT December 1, way b). Film only, behind "seamArrow" of src/film-order.json, off by default.
// A page listed in `after` leaves with the arrow as its acting left him. The stage keeps that look, and the arriving page's arrow is drawn eased from it to its own over `frames` frames of 60.
// Only what is drawn changes: the arrow's own state on the arriving page starts afresh as before, so no event and no step of the page moves.
import { FEEL_KEYS, type Feel } from '../cursor/act/feel'
import type { CursorPose } from '../cursor/body'
import order from '../film-order.json'

export const SEAM_ARROW = { on: order.seamArrow.on, frames: order.seamArrow.frames, after: order.seamArrow.after as readonly string[] }

export interface Kept { lean: number; squash: number; bend: number; feel: Feel }

export const keptOf = (c: CursorPose): Kept => ({ lean: c.lean, squash: c.squash, bend: c.bend, feel: { ...c.feel } })

const ease = (u: number): number => u * u * (3 - 2 * u)

export function easedOut(c: CursorPose, kept: Kept, share: number): CursorPose {
  if (share >= 1) return c
  const e = ease(Math.max(0, share))
  const mix = (a: number, b: number): number => a + (b - a) * e
  const feel = { ...c.feel }
  for (const k of FEEL_KEYS) feel[k] = mix(kept.feel[k], c.feel[k])
  return { ...c, lean: mix(kept.lean, c.lean), squash: mix(kept.squash, c.squash), bend: mix(kept.bend, c.bend), feel }
}
