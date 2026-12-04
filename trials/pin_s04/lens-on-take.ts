// A TRIAL of pin_s04's, laid over src/scenes/pinball/s04/lens.ts in the working tree only for a draw, never committed there (that cell is pin_pose_1's
// since 2:30 AM MT, December 4). It reads the frames and the ball's path sequence 4 draws with (pin_s04's stand-in of the reader until the take's path
// reaches the span). View 11 is the lens kit's own (pin_lens). The views of the coil (4.2), of the Street (4.3), of the dark and click2 (4.4) and of the hold and
// click3 (4.5) are TRIALS of pin_s04's toward rulings T28, T29 b and T31, offered to pin_pose_1: each has its numbers in ONE table at its head.
import type { Lens } from '../contract'
import { lensOf } from '../kit/lens'
import { add, aim, eased, mix, mix3, mixView, mul, poseOf, unit, type V3, type View } from '../kit/lens/math'
import { wireRide } from '../kit/lens/views'
import { SPIRAL, TIER_Y, floorZ } from '../../../table/layout'
import { ballAt, frameOf as frame, hasFrame, takeLength } from '../kit/standin-s04-take'

// The lens kit's word for a border on the left, the take's on the right.
const ALIAS: Record<string, string> = { seq1: 's01', seq2: 's02', seq3: 's03', seq4: 's04', seq5: 's05' }
// A name the take does not have (a shot that was cut, the page) lies before the scene: it bounds no frame of sequence 4.
const frameOf = (name: string): number => (hasFrame(name) ? frame(name) : ALIAS[name] && hasFrame(ALIAS[name]!) ? frame(ALIAS[name]!) : -1)
const take = { frameOf, ballAt, takeLength }
const kit = lensOf(take)
const Y2 = TIER_Y[2]!
const G2 = floorZ(2)
const ball = (n: number): V3 => { const b = ballAt(n); return [b.x, b.y, b.z + 0.5] }
// His place, evened over a few frames either side (a sum over the path; no memory).
const evened = (n: number, half: number): V3 => { let s: V3 = [0, 0, 0]; for (let i = -half; i <= half; i++) s = add(s, ball(n + i)); return mul(s, 1 / (2 * half + 1)) }

// THE COIL (shot 4.2): the lens goes down with him, outside the glass, on the Street's side of the coil, and looks at him through it.
export const COIL = { off: [-2.9, 3.3] as [number, number], up: 1.5, fov: 40, sx: 0.5, sy: 0.52, even: 3 }
const coil = (n: number): View => {
  const c = evened(n, COIL.even), eye: V3 = [SPIRAL.c[0] + COIL.off[0], Y2 + SPIRAL.c[1] + COIL.off[1], c[2] + COIL.up]
  return { eye, at: aim(eye, c, COIL.sx, COIL.sy, COIL.fov), fov: COIL.fov, sharp: c, open: 0 }
}

// THE DARK AND CLICK2 (shot 4.4): one standing lens up the table from the right Street flipper, over the Street, looking down the table: he in front of
// the flipper, the flipper across the picture behind him, the gap and the plate Unemployment Office beyond. It tilts with him and closes in (a zoom, the
// lens does not travel) as he rolls down onto the flipper, so that it is near well before the click and stays near on the flipper's answer.
export const DARK = { eye: [12.3, Y2 + 5.4, G2 + 3.6] as V3, wide: 46, near: 34, by: 6, sx: 0.54, sy: [0.64, 0.6] as [number, number], even: 3 }
const dark = (n: number): View => {
  const c = evened(n, DARK.even), k = eased(n, frame('heRolls'), frame('flipperOn') - DARK.by), fov = mix(DARK.wide, DARK.near, k)
  return { eye: DARK.eye, at: aim(DARK.eye, c, DARK.sx, mix(DARK.sy[0], DARK.sy[1], k), fov), fov, sharp: c, open: 0 }
}

// THE HOLD AND CLICK3 (shot 4.5, one shot with 5.1): behind him, above and a little to his right (35 degrees or more off the line of his point, and left of the
// garage, which else stands before HQ's door), over the raised flipper that holds him, looking up the table to HQ's door; it closes in a little through the hold. It stays on the flipper's answer `stay` frames after click3 (rulings 4, H: he and the flipper's
// answer in one frame for the first 4 frames), then it is thrown after him: no cut.
export const HOLD = { off: [1.0, 3.1, 1.9] as V3, closer: 0.88, fov: 50, sx: 0.5, sy: 0.72, stay: 4, thrown: 12 }
const hold = (n: number): View => {
  const click = frame('click3'), c = ball(click - 1), k = mix(1, HOLD.closer, eased(n, frame('shot4.5'), click))
  const eye = add(c, mul(HOLD.off, k))
  const held: View = { eye, at: aim(eye, c, HOLD.sx, HOLD.sy, HOLD.fov), fov: HOLD.fov, sharp: ball(n), open: 0 }
  if (n <= click + HOLD.stay) return held
  return mixView(held, wireRide(take, n), eased(n, click + HOLD.stay, click + HOLD.stay + HOLD.thrown))
}

// THE STREET (shots 4.2's tail and 4.3): the lens kit's view 13 with its own numbers, but his place is evened over frames of this view only, so that
// on the view's first frames the lens is not still up in the coil with him low in the picture.
export const STREET = { off: [3.6, 5.6, 3.9] as V3, fov: 40, sx: 0.56, sy: 0.6, even: 5 }
const street = (n: number): View => {
  const from = Math.max(frame('coilOut'), n - STREET.even), to = n + STREET.even
  let c: V3 = [0, 0, 0]
  for (let m = from; m <= to; m++) c = add(c, ball(m))
  c = mul(c, 1 / (to - from + 1))
  const eye = add(c, STREET.off)
  return { eye, at: aim(eye, c, STREET.sx, STREET.sy, STREET.fov), fov: STREET.fov, sharp: c, open: 0 }
}

export const viewAt = (n: number): View | null => {
  if (n >= frame('coilIn') && n < frame('coilOut')) return coil(n)
  if (n >= frame('coilOut') && n < frame('shot4.4')) return street(n)
  if (n >= frame('shot4.4') && n < frame('shot4.5')) return dark(n)
  if (n >= frame('shot4.5') && n < frame('s05')) return hold(n)
  return null
}
export const lens: Lens = (a) => { const v = viewAt(a.n); return v ? poseOf(v) : kit(a.n) }
void unit; void mix3
