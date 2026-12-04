// The pinball scene, the arrow's acts 5 and 8 (pose brief of the pinball director, Dec 4): the point and the click; drawn back and loosed. (Act 4, the held point, is struck: rulings 2, T19.)
// CALL: `seatPose(pointClick({ n, land, click, glass, eye, point }), glass)` in a sequence's hero.ts `cursor(at)`; act 8: `seatPose(drawBack({ n, aim, draw, click, glass, eye, point, from, after }), glass)`.
// Owner: pin_pose_1. Plain functions of the scene's own frame n and of what the caller hands in. Nothing here keeps memory from frame to frame, so any frame draws alone.
// No act changes his size or his shape: a Seat says only where his tip points, where his face looks and where his middle lies in the glass.
//
// Space: the stage's world, as toWorld() of src/stage/camera.ts gives it and as CameraPose.eye is in: x right, y up the page, z off the page, page pixels.
// Seat, Glass, aimed, mixSeat and seatPose are kit/seat.ts (owner pin_pose_2). The caller turns a Seat into his pose with seatPose(seat, glass).
import { across, add, clamp, cross, dot, len, mixSeat, mul, shown, smooth, spun, sub, swung, unit, aimed, type Glass, type Seat, type V3 } from './seat'

// The angle of his tip on the picture when he stands as a pointer on a screen, radians from the picture's right (src/pages/step3: ROLL.rest).
export const TIP_REST = 1.992
const clamp01 = (t: number): number => clamp(t)
const ease = smooth
// Fast off the mark and dead at the end: a pointer that goes to a place and stops there.
const arrive = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3)

// How far his middle may go along his tip before the glass stops him, in pixels: the room the dip and the bowstring have.
export const SLACK = 2.7
// The click's draw-off: how far his tip swings off the place before it comes down, radians, and over how many frames. Made large (the director's word of
// 2:52 AM MT, Dec 4: the swing is seen on a strip at playing size without being told where to look): a third of a right angle and more, a turn only.
// It is spread over 6 frames and eased at both ends (the director, 3:28 AM: a lean and not a flick).
export const LIFT = 0.6
export const LIFT_FRAMES = 6
// THE JAB (ruling T67 b: cause before effect): his tip comes down on the place this many frames BEFORE the click's own frame, so he is seen to jab
// before the flipper's ring goes solid (the click's frame) and before the flipper moves (the frame after it). The draw-off ends where the jab begins.
export const JAB = 2
// Act 8: how far his tip is drawn off his aim at the fullest, radians, where the caller names none, and the least it may be (so a caller's small number
// cannot make the lean unseen); and how far the tremble swings him at its fullest, radians. THE LEAN ENDS ON HIS AIM (ruling T63 c: his point stays on
// the door to the click; it had gone down to the right and stayed there): he rocks back off the door's line and comes forward onto it again, as an
// arrow is drawn and then laid on its mark. It is at its fullest at half of `HOME` of the wind-up and back on the line from `HOME` of it on; over the
// last `STILL` frames before the click the tremble dies, so the click's own frame draws him still and sharp on the line (T62: his arrow is read on it).
export const LEAN = 0.35
export const LEAN_LEAST = 0.25
export const HOME = 0.8
export const STILL = 3
export const TREMBLE = 0.12
// Act 8's marks from the frame the far door lights (ruling T63 a: he ANSWERS the light): he begins to turn onto the door `after` frames after it lights,
// is on it `over` frames later, and from there the wind-up builds to the click. Spread into the call: drawBack({ n, ...drawBackMarks(lit), click, ... }).
export const ANSWER = { after: 2, over: 8 }
export function drawBackMarks(lit: number): { aim: number; turn: number; draw: number } {
  return { aim: lit + ANSWER.after, turn: ANSWER.over, draw: lit + ANSWER.after + ANSWER.over }
}

// THE SHORT TAP (ruling T127 bb): each click is one tap of 2 to 4 frames, with no plant, no turn onto the place, no hold, no long draw and no tremble.
// ONE SWITCH FOR BOTH ACTS, off as it lies here: off, acts 5 and 8 play their long forms as before, to the last digit; on, `pointClick` and `drawBack`
// both hand the frame to `tap` below and the marks follow. `frames` is the tap's whole length, held to 2, 3 or 4.
export const TAP = { short: false, frames: 4 }
const tapLength = (): number => Math.max(2, Math.min(4, Math.round(TAP.frames)))
// The frames of a tap on a click: he is down on the place from `down`, through the click's own frame, and on `back` (a tap of 4 only) he is half way
// back to what he does next. He is down `lead` frames before the click (JAB where the length allows it, so the cause still comes before the effect,
// T67 b), never before the frame after `since`, the click before this one where the caller has one (a double click: the two taps do not overlap).
export function tapMarks(click: number, lead = JAB, since?: number): { down: number; click: number; back: number; done: number } {
  const F = tapLength()
  let down = click - Math.max(1, Math.min(lead, F - 1))
  if (since !== undefined) down = Math.min(click, Math.max(down, since + 1))
  const last = F >= 4 ? click + 1 : click
  return { down, click, back: last, done: last + 1 }
}
export interface Tap {
  n: number
  click: number
  glass: Glass
  eye: V3
  // The place under his tip on the click.
  point: V3
  // What he does before the tap, at this same frame, and after it (left out: the same as before).
  rest: Seat
  after?: Seat
  lead?: number
  since?: number
  show?: number
}
// ONE TAP: outside its frames he is what the caller hands in, untouched. On its first frame his tip is on the place, his flat side to the lens and
// his middle forward against the glass; so he stays through the click; a tap of 4 gives one frame half way back. A turn and a place in the glass only.
export function tap(o: Tap): Seat {
  const m = tapMarks(o.click, o.lead, o.since)
  const after = o.after ?? o.rest
  if (o.n < m.down) return o.rest
  if (o.n >= m.done) return after
  const on = aimed(o.glass, o.eye, o.point, o.show)
  const pressed: Seat = { ...on, shift: mul(on.tip, SLACK) }
  if (o.n <= o.click) return pressed
  return turnShown(pressed, after, 0.5, o.glass, o.eye)
}

// The lens's own right and up at the ball, from its eye and its up (the table's lenses keep z up).
const screen = (glass: Glass, eye: V3, up: V3): { e: V3; right: V3; high: V3 } => {
  const e = unit(sub(eye, glass.at))
  const right = unit(cross(up, e), [1, 0, 0])
  return { e, right, high: cross(e, right) }
}

// A TURN FROM ONE SEAT TO ANOTHER THAT NEVER GOES EDGE ON (ruling T28, point 4; T101 c). The plain turn between two seats takes the shortest way, and
// the shortest way from a tumble to a point may lay his flat side nearly along the lens's line half way (MEASURED: 0.83 of his flat side seen where he
// comes from, 0.84 where he goes, 0.49 between). Here his tip goes the same way, and his flat side is rolled about his own tip, no further than is
// needed, so that the lens sees of it at least the lesser of what it sees at the two ends. A turn only: his size and shape are not touched. Where the
// two ends show the lens opposite sides of him he must pass edge on to turn over, and the plain turn is kept.
export function turnShown(a: Seat, b: Seat, k: number, glass: Glass, eye: V3): Seat {
  const m = mixSeat(a, b, k)
  const e = unit(sub(eye, glass.at))
  const da = dot(unit(a.face), e), db = dot(unit(b.face), e)
  if (da * db <= 0) return m
  const side = da > 0 ? 1 : -1
  const least = Math.min(shown(a, glass, eye), shown(b, glass, eye))
  const tip = unit(m.tip)
  // the lens's line laid into the plane his flat side can turn in, and how much of him the lens can see at the most with his tip where it is
  const flat = across(mul(e, side), tip), most = len(flat)
  if (most < 1e-6) return m
  const best = mul(flat, 1 / most)
  const face = unit(across(m.face, tip))
  const off = Math.atan2(dot(cross(best, face), tip), dot(best, face))
  const room = least >= most ? 0 : Math.acos(least / most)
  if (Math.abs(off) <= room) return m
  return { tip: m.tip, face: spun(best, tip, off > 0 ? room : -room), shift: m.shift }
}

// PLANTED: he stands as the pointer everyone knows, face full to the lens, his tip up and to the left as on a screen.
export function planted(glass: Glass, eye: V3, up: V3 = [0, 0, 1]): Seat {
  const { e, right, high } = screen(glass, eye, up)
  return { tip: add(mul(right, Math.cos(TIP_REST)), mul(high, Math.sin(TIP_REST))), face: e, shift: [0, 0, 0] }
}

// A STAND-IN for the tumble the pinball's own files drive: he turns over and over as the ball rolls, `turns` a second. Only for sheets and tests of the acts, until the sequence hands in its own.
export function tumbleStandIn(n: number, glass: Glass, eye: V3, turns = 2.2, up: V3 = [0, 0, 1]): Seat {
  const { e, right, high } = screen(glass, eye, up)
  const a = (n / 60) * turns * 2 * Math.PI
  const lie = 0.55 * Math.sin(a * 0.37 + 1)
  const tip = add(mul(right, Math.cos(a)), mul(high, Math.sin(a)))
  return { tip, face: unit(add(mul(e, Math.cos(lie)), mul(cross(tip, e), Math.sin(lie)))), shift: [0, 0, 0] }
}

export interface PointClick {
  n: number
  // The frame he lands on the flipper and the frame of the click, read from the take by name by the caller.
  land: number
  click: number
  glass: Glass
  eye: V3
  // The place under his tip: the flipper under him, where the ball lies on it.
  point: V3
  // What he does before and outside the act (the tumble), at this same frame. Left out: the stand-in.
  rest?: Seat
  // What he does after the click (act 6, point first), at this same frame. Left out: he keeps his point.
  after?: Seat
  // Frames he holds his point dead still before the click (lens notes 1: 20).
  still?: number
  // Whether he first stands planted as a pointer (left out: yes). No: he goes from what he does before straight onto the place, for a click set up
  // while he is still on his way to the flipper (ruling T92 c: five frames on the flipper are too few; `land` is then the frame the set-up begins).
  plant?: boolean
  // The least share of his length the lens is to see (seat.ts: aimed). Left out: 0.6.
  show?: number
  up?: V3
  // SCRATCH (pin_pose_2's offer, T116 a (3)): how far his tip swings off the place before the jab, radians (left out: LIFT). 0: his point stays on the
  // place from `on` through the click; the tap is then his press along his own point alone.
  lift?: number
}

// The parts of act 5 in frames from the landing, for a landing-to-click span of L frames: he has stopped by `stop`, stands planted to `stand`, has his tip on the place by `on`, and is dead still from there to the click.
export function pointClickMarks(land: number, click: number, still = 20): { stop: number; stand: number; on: number; lift: number; jab: number; click: number; up: number; done: number } {
  if (TAP.short) { const t = tapMarks(click); return { stop: t.down, stand: t.down, on: t.down, lift: t.down, jab: t.down, click, up: t.back, done: t.done } }
  const L = Math.max(4, click - JAB - land)
  const hold = Math.min(still, Math.floor(L * 0.45))
  const free = L - hold
  const stop = Math.max(1, Math.round(free * 0.3))
  const stand = Math.max(stop, Math.round(free * 0.55))
  return { stop: land + stop, stand: land + stand, on: click - JAB - hold, lift: click - JAB - LIFT_FRAMES, jab: click - JAB, click, up: click + 3, done: click + 9 }
}

// ACT 5, THE POINT AND THE CLICK. From the landing: he stops tumbling and stands planted as a pointer; he turns his tip onto the flipper under him and holds it dead still; on the click his tip dips, sharp and small, and comes back.
// It runs on the film's own frames n, also where the film is slowed (rulings 1, R8).
export function pointClick(o: PointClick): Seat {
  const rest = o.rest ?? tumbleStandIn(o.n, o.glass, o.eye, undefined, o.up)
  if (TAP.short) return tap({ n: o.n, click: o.click, glass: o.glass, eye: o.eye, point: o.point, rest, after: o.after, show: o.show })
  if (o.n < o.land) return rest
  const m = pointClickMarks(o.land, o.click, o.still)
  const on = aimed(o.glass, o.eye, o.point, o.show)
  if (o.plant === false) {
    if (o.n < m.on) return turnShown(rest, on, ease((o.n - o.land + 1) / Math.max(1, m.on - o.land)), o.glass, o.eye)
  } else {
    const stand = planted(o.glass, o.eye, o.up)
    if (o.n < m.stop) return turnShown(rest, stand, arrive((o.n - o.land + 1) / (m.stop - o.land)), o.glass, o.eye)
    if (o.n < m.stand) return stand
    if (o.n < m.on) return turnShown(stand, on, ease((o.n - m.stand + 1) / (m.on - m.stand)), o.glass, o.eye)
  }
  // The click, as a pointer's tap: over `LIFT_FRAMES` frames his tip draws off the place (a small swing in his own plane and his middle back along his tip),
  // then on the JAB's frame, `JAB` frames before the click (T67 b), it is down on the place, his middle forward, held through the click and three frames; then back to rest on the place.
  // The swing is a turn about the LENS'S OWN LINE OF SIGHT (T31 b, point 3: the turn's plane faces the lens), so it reads on the screen at its full
  // angle whatever way his point lies; his flat side stays turned to the lens as it was.
  const { e, high } = screen(o.glass, o.eye, o.up ?? [0, 0, 1])
  const side = dot(cross(e, on.tip), high) >= 0 ? 1 : -1
  const off = o.n < m.lift ? 0 : o.n < m.jab ? ease((o.n - m.lift + 1) / (m.jab - m.lift)) : 0
  const push = o.n < m.jab ? -off : o.n < m.up ? 1 : 1 - ease((o.n - m.up + 1) / (m.done - m.up))
  const drawn = off > 0 ? swung(on, e, side * (o.lift ?? LIFT) * off) : on
  const pressed: Seat = { ...drawn, shift: mul(drawn.tip, SLACK * push) }
  if (o.after && o.n >= m.up) return mixSeat(pressed, o.after, ease((o.n - m.up + 1) / (m.done - m.up)))
  return pressed
}

export interface DrawBack {
  n: number
  // The frame he turns his tip up the wire, the frame the drawing back begins (the far door lights) and the frame of the click, read from the take by name by the caller.
  aim: number
  draw: number
  click: number
  glass: Glass
  eye: V3
  // The far place he aims at: HQ's door, up the wire.
  point: V3
  // What he does before the act, at this same frame (act 5 at the flipper under him). Left out: planted.
  from?: Seat
  // What he does after the click (act 6, point first), at this same frame. Left out: he keeps his aim.
  after?: Seat
  // The short tap only: the frame of the click before this one (a double click), so that this tap begins after it. Left out: the tap leads by one frame.
  since?: number
  // Frames of the turn onto the far place (left out: 10) and how far his tip is drawn off it at the fullest, radians (left out: LEAN; never less than LEAN_LEAST).
  turn?: number
  lean?: number
  show?: number
  up?: V3
}

// ACT 8, DRAWN BACK AND LOOSED (shot 4.5; the director's ruling of 2:16 AM MT Dec 4: a lean back and a growing tremble, turns only, with the few pixels his glass allows; no slide, no dart).
// He turns his tip up the wire onto the far door and holds. From `draw` he rocks back off his aim and comes forward onto it again (T63 c), his middle against the rear of the glass, and trembles more and more until just before the click.
// On the click he is down on his aim at once, still, his middle forward: the same tap as act 5's, long drawn. What carries the drawing back round him (fire, lamp, spring, flipper) is others' work.
export function drawBack(o: DrawBack): Seat {
  const from = o.from ?? planted(o.glass, o.eye, o.up)
  if (TAP.short) return tap({ n: o.n, click: o.click, glass: o.glass, eye: o.eye, point: o.point, rest: from, after: o.after ?? from, lead: 1, since: o.since, show: o.show })
  if (o.n < o.aim) return from
  const on = aimed(o.glass, o.eye, o.point, o.show)
  const turn = Math.max(1, Math.min(o.turn ?? 10, o.draw - o.aim))
  if (o.n < o.aim + turn) return mixSeat(from, on, ease((o.n - o.aim + 1) / turn))
  if (o.n < o.draw) return on
  if (o.n < o.click) {
    const k = clamp01((o.n - o.draw + 1) / Math.max(1, o.click - o.draw))
    // The tremble grows slowly and then more, as a string is drawn.
    const pull = k * k
    // The lean and the tremble are turns about the LENS'S OWN LINE OF SIGHT (T31 b, point 3), so they read on the screen at their full angle.
    // Its sense: his tip goes DOWN the screen, away from straight up, so the lean never passes through "tip up" (which reads as no lean at all: SEEN
    // on the strip of de0fa6b9) and ends well to one side of it; at the flipper that is a lean into the flipper under him (the director, 3:25 AM).
    const { e, high } = screen(o.glass, o.eye, o.up ?? [0, 0, 1])
    const side = dot(cross(e, on.tip), high) >= 0 ? -1 : 1
    // Out and back: fullest at half of HOME, on the door's line again from HOME on (T63 c).
    const rock = k < HOME ? Math.sin((Math.PI * k) / HOME) ** 2 : 0
    const back = swung(on, e, side * Math.max(LEAN_LEAST, o.lean ?? LEAN) * rock)
    // The tremble grows with the wind-up and dies over the last STILL frames, so he is still on the click.
    const calm = clamp01((o.click - o.n) / STILL)
    // His middle goes back along his own line a little more on EVERY frame, to the rear of the glass on the click's eve (T63 j: the bowstring).
    return shaking({ ...back, shift: mul(back.tip, -SLACK * k) }, e, o.n, pull * ease(calm))
  }
  const up = o.click + 3
  const done = o.click + 9
  const push = o.n < up ? 1 : 1 - ease((o.n - up + 1) / (done - up))
  const loosed: Seat = { ...on, shift: mul(on.tip, SLACK * push) }
  if (o.after && o.n >= up) return mixSeat(loosed, o.after, ease((o.n - up + 1) / (done - up)))
  return loosed
}

// A tremble that changes no size: a small quick turn about the lens's line of sight. `much` 0 to 1. (His body's own tremble is not used: it takes room from the bore and his view would then draw him smaller.)
const shaking = (s: Seat, axis: V3, n: number, much: number): Seat => swung(s, axis, TREMBLE * clamp01(much) * (Math.sin(n * 2.9) + 0.6 * Math.sin(n * 4.7 + 0.7)))
