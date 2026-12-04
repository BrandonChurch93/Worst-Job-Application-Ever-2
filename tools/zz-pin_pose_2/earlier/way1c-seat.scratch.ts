// SCRATCH, UNREAD (order 715, December 4), imported by nothing, laid by nobody. An EARLIER trial, overtaken by what is pushed or by a later scratch: way 1, third state. It would replace src/scenes/pinball/kit/seat.ts; that file's md5 when this was made: UNKNOWN (not kept). Below this one line the file is byte for byte the scratch file of md5 6ec9299b253dcb8a49a2cf5ecbdd39f1.
import { blendPose, CursorBody, restPose, type CursorPose } from '../../../cursor/body'
import { UNIT } from '../../../cursor/contract'
import { AXIS, TOP } from '../../../cursor/model/shape'
import { config } from '../../../config'
import * as switches from '../switches'

// THE SEAT: how the arrow sits in his glass ball on one frame of the pinball scene. The one shape every act of the kit returns.
// It holds a turn and a place and nothing else: no length, no width, no size. So no act can stretch, squash or scale him.
//
// Space: the stage's world, as `toWorld` of src/stage/camera.ts gives it and as a lens's `eye` is in: x right, y UP the page, z off the page, page pixels.
export type V3 = readonly [number, number, number]

// The ball on this frame, handed in by the caller from the take: its middle, and its speed in pixels a frame (the direction of `v` is its heading).
export interface Glass { at: V3; v: V3 }

// `tip`: where his tip points, a unit vector. `face`: where his face (the white enamel) looks, a unit vector at right angles to `tip`.
// `shift`: from the ball's middle to his own middle, pixels; an act keeps it inside the bore (`ROOM`).
export interface Seat { tip: V3; face: V3; shift: V3 }

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2])
export const unit = (a: V3, or: V3 = [0, 0, 1]): V3 => {
  const l = len(a)
  return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : or
}
// What is left of `a` at right angles to the unit vector `n`.
export const across = (a: V3, n: V3): V3 => sub(a, mul(n, dot(a, n)))
export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v))
export const smooth = (t: number): number => {
  const k = clamp(t)
  return k * k * (3 - 2 * k)
}

// `a` turned by `angle` radians about the unit vector `axis`.
export const spun = (a: V3, axis: V3, angle: number): V3 => {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return add(add(mul(a, c), mul(cross(axis, a), s)), mul(axis, dot(axis, a) * (1 - c)))
}

// The room in the glass. `bore`: the radius of the ball's inner wall, pixels (the body's own files hold a sealed body inside 0.875 of the ball's radius less 1).
// `reach`: how far his outline reaches from his middle, flat in his own plane (MEASURED by tests/scene-pinball-kit-seat.test.ts on his body as it is drawn). `thick`: his thickness.
// So flat across his own plane he has `bore - reach` pixels of play, and along his face's direction what `depth` gives.
export const ROOM = { ball: config.table.ballPx, bore: (config.table.ballPx / 2) * 0.875 - 1, reach: 38.3, thick: TOP * UNIT }
// How far along his face's direction, either way, his middle may go before a corner meets the glass, for a shift `flat` pixels across his own plane.
export const depth = (flat = 0): number => Math.max(0, Math.sqrt(Math.max(0, ROOM.bore * ROOM.bore - (ROOM.reach + flat) * (ROOM.reach + flat))) - ROOM.thick / 2)

// A shift brought inside the bore for the seat it belongs to: the part across his plane is cut to the play there, the part along his face to the depth left.
export const kept = (shift: V3, face: V3): V3 => {
  const deep = dot(shift, face)
  const flat = across(shift, face)
  const play = Math.max(0, ROOM.bore - ROOM.reach)
  const f = len(flat)
  const cut = f > play ? mul(flat, play / f) : flat
  const most = depth(Math.min(f, play))
  return add(cut, mul(face, clamp(deep, -most, most)))
}

// THE TURN TO A WAY: his tip along the direction `way`, his face to the lens as far as that leaves it free.
// `to`: from the ball's middle toward the lens's eye. `show`: the least share of his length the lens is to see, 0 to 1. A way that runs at the lens or away from it
// would show him end on, as a sliver; the tip is then leant out of that line until `show` of his length is seen, keeping its side of the lens.
// `up`: which way on the picture counts when `way` runs dead along the lens's line (left out: off the page, the table's up).
export function turned(way: V3, to: V3, show = 0.6, up: V3 = [0, 0, 1]): Seat {
  const e = unit(to)
  let d = unit(way, [0, 1, 0])
  const along = dot(d, e)
  const seen = Math.sqrt(Math.max(0, 1 - along * along))
  const least = clamp(show, 0.05, 1)
  if (seen < least) {
    let side = across(d, e)
    if (len(side) < 1e-4) side = across(up, e)
    if (len(side) < 1e-4) side = across([0, 1, 0], e)
    d = unit(add(mul(unit(side), least), mul(e, (along < 0 ? -1 : 1) * Math.sqrt(1 - least * least))))
  }
  const face = unit(across(e, d), [0, 0, 1])
  return { tip: d, face, shift: [0, 0, 0] }
}

// THE TURN TO A POINT: his tip on the point `at` (the stage's world), from where the ball is. `eye`: the lens's eye.
export const aimed = (glass: Glass, eye: V3, at: V3, show = 0.6): Seat => turned(sub(at, glass.at), sub(eye, glass.at), show)

// HOW MUCH OF HIM THE LENS SEES, 0 to 1: the share of his flat side turned to the eye. 1: flat to the lens; 0: edge on, a thin dark line in the glass. A seat made by
// `turned` or `aimed` WITH THE EYE OF THE LENS THAT DRAWS THE FRAME is never under its `show` (0.6 left alone). A seat made with another eye (a lens of another shot,
// the scene's standing lens) may be edge on to the lens that draws: a builder proves his calls with this, on every frame, with the eye his lens cell gives.
export const shown = (seat: Seat, glass: Glass, eye: V3): number => Math.abs(dot(unit(seat.face), unit(sub(eye, glass.at))))

type Q = readonly [number, number, number, number]
const quat = (s: Seat): Q => {
  // The turn that carries x to his tip, z to his face.
  const x = s.tip
  const z = s.face
  const y = cross(z, x)
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]
  const t = m[0]! + m[4]! + m[8]!
  if (t > 0) {
    const k = 0.5 / Math.sqrt(t + 1)
    return [(m[7]! - m[5]!) * k, (m[2]! - m[6]!) * k, (m[3]! - m[1]!) * k, 0.25 / k]
  }
  if (m[0]! > m[4]! && m[0]! > m[8]!) {
    const k = 2 * Math.sqrt(1 + m[0]! - m[4]! - m[8]!)
    return [0.25 * k, (m[1]! + m[3]!) / k, (m[2]! + m[6]!) / k, (m[7]! - m[5]!) / k]
  }
  if (m[4]! > m[8]!) {
    const k = 2 * Math.sqrt(1 + m[4]! - m[0]! - m[8]!)
    return [(m[1]! + m[3]!) / k, 0.25 * k, (m[5]! + m[7]!) / k, (m[2]! - m[6]!) / k]
  }
  const k = 2 * Math.sqrt(1 + m[8]! - m[0]! - m[4]!)
  return [(m[2]! + m[6]!) / k, (m[5]! + m[7]!) / k, 0.25 * k, (m[3]! - m[1]!) / k]
}
const turn = (q: Q, v: V3): V3 => {
  const u: V3 = [q[0], q[1], q[2]]
  const t = mul(cross(u, v), 2)
  return add(add(v, mul(t, q[3])), cross(u, t))
}

// A seat part of the way from `a` to `b`, by the shortest turn: for going from one act into the next, or from the old tumble into an act. `k` 0 is `a`, 1 is `b`.
export function mixSeat(a: Seat, b: Seat, k: number): Seat {
  const t = clamp(k)
  if (t <= 0) return a
  if (t >= 1) return b
  const p = quat(a)
  let q = quat(b)
  let c = p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]
  if (c < 0) {
    q = [-q[0], -q[1], -q[2], -q[3]]
    c = -c
  }
  let wa = 1 - t
  let wb = t
  if (c < 0.9995) {
    const w = Math.acos(c)
    wa = Math.sin((1 - t) * w) / Math.sin(w)
    wb = Math.sin(t * w) / Math.sin(w)
  }
  const m: [number, number, number, number] = [p[0] * wa + q[0] * wb, p[1] * wa + q[1] * wb, p[2] * wa + q[2] * wb, p[3] * wa + q[3] * wb]
  const l = Math.hypot(m[0], m[1], m[2], m[3]) || 1
  const r: Q = [m[0] / l, m[1] / l, m[2] / l, m[3] / l]
  return { tip: turn(r, [1, 0, 0]), face: turn(r, [0, 0, 1]), shift: add(mul(a.shift, 1 - t), mul(b.shift, t)) }
}

// A seat turned as a whole by `angle` radians about the unit vector `axis` (the stage's world): a knock, a tremble, a lean.
export const swung = (s: Seat, axis: V3, angle: number): Seat => ({ tip: spun(s.tip, axis, angle), face: spun(s.face, axis, angle), shift: s.shift })

// His own direction from tail to tip in the body's own space (x right, y up, the tip at the origin): the way a pointer points.
const POINTS = Math.atan2(AXIS[1], -AXIS[0])
const HALF = config.table.ballPx / 2

// THE POSE: the seat as the pose his own view draws, sealed in the ball whose middle is `glass.at`. His length is 1 and his size is 1, always; his acting is plain, so nothing of a mood
// shortens or lengthens him. `extra`: what a caller adds from his own files (damage, wounds); `squash`, `scale` and `feel` given there are not taken.
// `spent` (ruling T91 C 19: way 1, the lead's answer): the share, 0 to 1, of THURSDAY'S OWN EXHAUSTED STATE he is in. In the pipe the
// film that follows the scene (played 5334 on) has him 'exhausted': shorter, his tail curled, his white enamel run over his dark edge. From the pipe's first
// blow on the scene brings him into that same state, so that nothing of him changes at the cut. It is the old film's own acting with the old film's own numbers,
// READ from its code on a body of its own kind (`thursdaySpent` below; none is typed here), mixed in by the old film's own `blendPose`; no old file is changed.
// This is the ONE place a seat hands a pose whose length is not 1, and only by this share: left out or 0 the pose is the plain one, to the last number. His
// turn, his place and his flat side are the seat's as ever (the exhausted lean is not added here: it is the seat's own DROOP, `drooped` below, which the caller
// lays on the seat with the same share where his turn is his own, and not where the caller's turn already ends on Thursday's own angle).
// Its own switch: `pipeSpent` in the scene's switches (off: plain to the last frame, whatever share is handed in; a scene without the word has it on).
export function seatPose(seat: Seat, glass: Glass, extra: Partial<CursorPose> = {}, spent = 0): CursorPose {
  const share = (switches as Record<string, unknown>).pipeSpent === false ? 0 : clamp(spent)
  const face = unit(seat.face)
  // The view lays him by the shortest turn that carries the page's up to his face; the tip's angle is told in the plane before that turn.
  const tilt = Math.hypot(face[0], face[1])
  const axis: V3 = tilt > 1e-9 ? [-face[1] / tilt, face[0] / tilt, 0] : [1, 0, 0]
  const flat = tilt > 1e-9 ? spun(seat.tip, axis, -Math.atan2(tilt, face[2])) : face[2] < 0 ? [seat.tip[0], -seat.tip[1], 0] as V3 : seat.tip
  const lean = POINTS - Math.atan2(flat[1], flat[0])
  const at = add(glass.at, kept(seat.shift, face))
  const pose = restPose(at[0] + 960, 540 - at[1], { ...extra, z: at[2] - HALF - 1, inBall: true, centred: true, taken: true, onPage: true, acting: 'plain', lean, spin: 0, face: { x: face[0], y: face[1], z: face[2], back: ROOM.thick / 2 } })
  pose.squash = 1
  pose.scale = 1
  if (!(share > 0)) return pose
  const t = thursdaySpent()
  return { ...blendPose(pose, { ...pose, acting: t.acting, squash: t.squash, bend: t.bend, feel: { ...t.feel } }, share), scale: 1 }
}
// HIS POINT DROPS AS HE SPENDS HIMSELF (the sheet critic on f049ffd5, 8:45 AM MT Dec 4: "a change in him a still can show: his point dropping. A droop is
// a turn of the whole arrow, not a bend"). Thursday's exhausted state LEANS: its body is turned whole by its own number (`feel.lean`, read off the old film's
// body below, none typed). In the scene his turn is the seat's, so that lean was not his; here it is, as a DROOP: the whole arrow turned in his own plane, his
// point toward DOWN THE PAGE (the way everything on the table falls, to the drain and down the pipe), by that lean times the share, and never past straight
// down: a point that already hangs straight down the page is not turned at all. Nothing of him is bent, stretched or scaled by it. THE CALLER lays it on the
// seat, before the pose, with the share of `spending` below, and takes it off again by the share with which his turn is handed to Thursday's film at the
// scene's end (there his angle is Thursday's own and no droop is added to it). Behind the same switch as the state itself.
const DOWN: V3 = [0, -1, 0]
export const drooped = (seat: Seat, share: number): Seat => {
  const k = (switches as Record<string, unknown>).pipeSpent === false ? 0 : clamp(share)
  if (!(k > 0)) return seat
  const face = unit(seat.face), tip = unit(seat.tip, [0, 1, 0])
  const flat = across(DOWN, face)
  if (len(flat) < 1e-6) return seat
  const off = Math.atan2(dot(cross(tip, flat), face), dot(tip, flat))
  const most = Math.abs(thursdaySpent().feel.lean) * k
  return swung(seat, face, Math.sign(off) * Math.min(Math.abs(off), most))
}
// THE SPENDING IS SEEN (ruling T91 C 22, point 2): the share for `spent` on frame n, where `blow` is the frame of the pipe's first blow (the cap; the caller
// reads it from the take by its name). It BEGINS on the blow's own frame and runs on by even steps over the `over` frames after it, so that he is seen going
// limp as his fire dies and does not come out from behind the cap a changed arrow. It goes SLOWLY AT FIRST and then he gives way (the square of the even
// step: the critic read no change from frame to frame on the frames where he is clear, so most of it now falls there): where the cap's frames are over him
// he is a tenth of it and less, still nearly his plain self, and he is wholly spent `over` frames after the blow. Before the blow 0, after it 1 to the last frame. Every in-between is
// `seatPose`'s share of the two approved states and nothing else; no event is added and no look.
// `over` is 9 (it was 8): MEASURED on the drawn frames (8:59 AM MT Dec 4), his face has all of the exhausted state's paleness by four fifths of the share and
// changes no more after it, and the critic read the step from 0.44 to 0.60 as one arrow swapped for another. With 9 the five frames where he is clear in the
// pipe (the 5th to the 9th counted with the blow's own) stand at 0.25, 0.36, 0.49, 0.64 and 0.81, a like step of paleness on each, and the last of his
// point's droop falls on the frame after them.
export const SPEND_OVER = 9
export const spending = (n: number, blow: number, over: number = SPEND_OVER): number => { const u = n < blow ? 0 : clamp((n - blow + 1) / (Math.max(0, over) + 1)); return u * u }
// Thursday's exhausted state as the old film's own body gives it at rest: its length as drawn, the curl of its tail and what it feels (the melt). Made once.
let spentPose: CursorPose | null = null
const thursdaySpent = (): CursorPose => {
  if (!spentPose) { const body = new CursorBody(); body.act('exhausted'); spentPose = body.pose() }
  return spentPose
}
