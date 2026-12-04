// PINBALL SCENE, THE LENS OF SEQUENCES 4 AND 5 (pin_pose_1, by the pinball director's second brief of 2:30 AM MT Dec 4): views 11 to 20, each a plain function of
// the take and of n. No view keeps memory, none types a frame: every moment is a name of the take (the one table of names is pin_lens's ./take.ts).
// Places are in balls as src/table/layout.ts writes them (x across from the table's left edge, y DOWN the page, z up); the take's ball is the pinball
// builder's: z is the FLOOR under him, his middle half a ball higher. Views 11 to 15, 19 and 20 are taken over from pin_lens's views.ts at 0798c4fd as they
// stood; view 16, the flight, is built anew (T22, T28, T29). Shot 5.4 CALLS pin_lens's door view (T29, point 1); it is not copied.
//
// THE CALL: `lateLensOf(take)(n)` gives the stage's camera for n from `shot4.1` to `out`, null outside. `take` is { frameOf(name), ballAt(n) }; a builder with
// a stand-in path hands in his own ballAt (z the floor under him). s04/lens.ts and s05/lens.ts call it on the take as it stands.
import type { CameraPose } from '../../../../stage/types'
import { APRON_Y, FLIP, MID, SPIRAL, TIER_Y, floorZ, table } from '../../../../table/layout'
import { NAMES, take as standing, type Take } from './take'
import { add, aim, eased, mix, mix3, mixView, mul, poseOf, seen, share, smooth, sub, unit, type V3, type View } from './math'
import { DOORS } from '../../../../table/draw'

const Y0 = TIER_Y[0]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G2 = floorZ(2)

// The names this file reads otherwise than the shared table: view 16 begins on the sequence's own first frame, `s05`, which every take carries (the
// builder's whole take has no shot 5.2: pin_s04's measure of 5:21 AM, the views threw on it).
const OWN: { [k in keyof typeof NAMES]?: string } = { flight: 's05' }
const at = (take: Take, name: keyof typeof NAMES): number => take.frameOf(OWN[name] ?? NAMES[name])
// His middle: the take gives the floor under him.
const ball = (take: Take, n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z + 0.5]
}
// His place, evened over a few frames either side, so a travelling lens does not twitch on a blow. A sum over the take; no memory.
const evened = (take: Take, n: number, half = 4): V3 => {
  let s: V3 = [0, 0, 0]
  for (let i = -half; i <= half; i++) s = add(s, ball(take, n + i))
  return mul(s, 1 / (2 * half + 1))
}
// The way he goes over the board (level), read from his places before and after.
const heading = (take: Take, n: number, half = 6): V3 => {
  for (const h of [half, half * 3, half * 8]) {
    const d = sub(ball(take, n + h), ball(take, n - h))
    if (Math.hypot(d[0], d[1]) > 0.2) return unit([d[0], d[1], 0])
  }
  return [0, -1, 0]
}
// The lens that travels behind him: back along his way, up, looking a little ahead of him.
const chase = (take: Take, n: number, k: { back: number; up: number; ahead: number; fov: number; open: number }): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  return { eye: add(add(c, mul(h, -k.back)), [0, 0, k.up]), at: add(c, mul(h, k.ahead)), fov: k.fov, sharp: c, open: k.open }
}
// The old wide view of the whole table (Thursday's `table-wide`).
const WIDE: View = { eye: [MID, APRON_Y + 17.4, 8.4], at: [MID, Y2 + 0.45, -1.86], fov: 35, open: 0 }
// HQ's revolving door, where he strikes it.
export const DOOR: V3 = [MID, Y0 + 6.1, G0 + 0.5]
// HQ's own doorway, behind the revolving door: the one that goes gold (its middle).
export const DOORWAY: V3 = [DOORS.x + DOORS.w / 2, Y0 + DOORS.y, G0 + DOORS.h / 2]

// VIEW 11, up the wire (shot 4.1): the travelling lens behind him.
const WIRE = { back: 4.0, up: 2.0, ahead: 0.8, fov: 42, open: 5 }
export const wireRide = (take: Take, n: number): View => chase(take, n, WIRE)

// VIEW 12, the coil (shot 4.2; the director's word of 2:39 and 2:52 AM: the coil's view GOES WITH HIM): the lens goes down with him, outside the glass,
// on the Street's side of the coil, a ball and a half over him, and looks at him through it; he is held at one place of the frame all the way down.
// The numbers are pin_s04's trial of 2:57 AM (STATED by pin_s04: seen on 4 test pictures, he read through the glass on 3, fainter on the fourth).
export const COIL = { off: [-2.9, 3.3] as [number, number], up: 1.5, fov: 40, sx: 0.5, sy: 0.52, even: 3 }
export const coil = (take: Take, n: number): View => {
  const c = evened(take, n, COIL.even)
  const eye: V3 = [SPIRAL.c[0] + COIL.off[0], Y2 + SPIRAL.c[1] + COIL.off[1], c[2] + COIL.up]
  return { eye, at: aim(eye, c, COIL.sx, COIL.sy, COIL.fov), fov: COIL.fov, sharp: c, open: 0 }
}

// VIEW 13, the Street (shots 4.2's tail and 4.3): drifts with HIM from its first frame, from down the table and to the right, looking up the table and
// to the left, so the sign You're Fired stands ahead of him. It is aimed by his place alone; it never follows a steel ball. His place is evened over
// frames of this view only (pin_s04's mend), so on its first frames the lens is not still up in the coil with him low in the picture.
const MIDST = { off: [3.6, 5.6, 3.9] as V3, fov: 40, sx: 0.56, sy: 0.6, even: 5 }
export const streetMid = (take: Take, n: number): View => {
  const from = Math.max(at(take, 'street'), n - MIDST.even)
  const to = n + MIDST.even
  // (the terms are COUNTED: on a half frame, which the open shutter asks for, the span from the cut is not a whole number of frames)
  let c: V3 = [0, 0, 0]
  let terms = 0
  for (let m = from; m <= to; m++) { c = add(c, ball(take, m)); terms++ }
  c = mul(c, 1 / terms)
  const eye = add(c, MIDST.off)
  return { eye, at: aim(eye, c, MIDST.sx, MIDST.sy, MIDST.fov), fov: MIDST.fov, sharp: c, open: 0 }
}

// THE RIGHT STREET FLIPPER, the stage of the dark (shots 4.4 and 4.5): its pivot, the way it lies when it hangs, its tip, the gap and the one lit plate.
const RIGHT = table.flippers.find((f) => f.tier === 2 && f.side === 'right')!
const HANG = (FLIP.rest * Math.PI) / 180
export const PIVOT: V3 = [RIGHT.pivot[0], RIGHT.pivot[1], G2]
export const TIP: V3 = [RIGHT.pivot[0] - FLIP.length * Math.cos(HANG), RIGHT.pivot[1] + FLIP.length * Math.sin(HANG), G2]
export const GAP: V3 = [MID, TIP[1], G2]
export const PLATE: V3 = [MID, APRON_Y + 0.5, G2 - 0.9]
// From a place, `far` balls off toward the lens: `round` degrees over the board (0 is straight up the page, turning to the table's right), `up` degrees
// above the floor.
const off = (p: V3, round: number, up: number, far: number): V3 => {
  const r = (round * Math.PI) / 180
  const u = (up * Math.PI) / 180
  return add(p, [far * Math.cos(u) * Math.sin(r), -far * Math.cos(u) * Math.cos(r), far * Math.sin(u)])
}
// How far the lens stands from him for the ball to be `size` of the frame's height.
const farFor = (size: number, fov: number): number => 1 / (2 * size * Math.tan((fov * Math.PI) / 360))

// VIEW 14, THE DARK (shot 4.4; T28, T31, T31 b): ONE STANDING LENS up the table from the right Street flipper, over the Street and left of the garage
// under the coil (from the right of x 13.7 the garage's wall hides him: SEEN by pin_s04 on 7 pictures of my first build), looking down the table: he in
// front of the flipper, the flipper across the picture behind him, the gap and the lit plate beyond. The eye is pin_s04's trial (STATED by pin_s04 as
// seen clear on his pictures). It tilts with him and closes in by its glass alone (the lens does not travel) as he rolls down onto the flipper. From
// `before` frames before click 2 to the cut THE PICTURE STANDS STILL (T31 b, point 2: the flipper's answer is seen against a still picture), framed to
// hold both the place he has at the click and the place the raised flipper holds him after it. Over the cut from the Street he keeps his place.
export const DARK = {
  eye: [12.3, Y2 + 5.4, G2 + 3.6] as V3,
  // the glass while the steel balls go down, and on the still picture; it closes from `heRolls` to `by` frames before `flipperOn`, over `least` frames or more (T46: he is driven onto the flipper in a few frames)
  wide: 46, near: 38, by: 0, least: 10,
  // his place in the frame where the Street's view left him; and, on the still picture, the place of the point half way between his two rests
  sx: [MIDST.sx, 0.47] as [number, number], sy: [MIDST.sy, 0.56] as [number, number],
  // the ball's greatest size at any frame of the view, of the frame's height: the glass widens rather than let him be larger
  most: 0.36,
  // the picture stands still from this many frames before the click (T31 asks 12); it comes to rest over `settle` frames
  before: 13, settle: 10
}
const fovFor = (d: number, size: number) => (2 * Math.atan(1 / (2 * d * size)) * 180) / Math.PI
const gapOf = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
export const darkFlipper = (take: Take, n: number): View => {
  const click = take.frameOf('click2')
  const k = eased(n, take.frameOf('heRolls'), Math.max(take.frameOf('heRolls') + DARK.least, take.frameOf('flipperOn') - DARK.by))
  // His two rests in the still picture: on the flipper at the click, and where the raised flipper holds him on the view's last frame.
  const a = ball(take, click)
  const b = ball(take, take.frameOf('shot4.5') - 1)
  const mid = mix3(a, b, 0.5)
  const c = evened(take, n, 3)
  const s = eased(n, click - DARK.before - DARK.settle, click - DARK.before)
  const p = mix3(c, mid, s)
  // The glass: never so near that the ball is over `most`: with him now while the lens goes with him; on the still picture at the nearest place he
  // has from the click to the cut, so the still picture's glass does not change.
  let nearest = Infinity
  for (let m = click; m < take.frameOf('shot4.5'); m++) nearest = Math.min(nearest, gapOf(DARK.eye, ball(take, m)))
  const fov = Math.max(mix(DARK.wide, DARK.near, k), mix(fovFor(gapOf(DARK.eye, c), DARK.most), fovFor(nearest, DARK.most), s))
  return { eye: DARK.eye, at: aim(DARK.eye, p, mix(DARK.sx[0], DARK.sx[1], k), mix(DARK.sy[0], DARK.sy[1], k), fov), fov, sharp: c, open: 0 }
}

// VIEW 15, OVER HIS SHOULDER DOWN THE DOOR'S LINE, THEN AFTER HIM (shots 4.5 and 5.1, ONE shot; T28, T31, T43, T63 b, d, e; T62 C2: it holds to the
// border of sequence 5). The lens stands FAR behind him in the crook of the raised flipper, beyond the table's foot, a little to the table's right of the
// line from HQ's door through him (from its LEFT a round post of the table stands across him: SEEN on drawn frames) and low over it, and looks up the whole dark table through a LONG glass: he about a quarter of the frame's height, left
// of the middle and low; the flipper under him, seen holding him; and HQ's lit door, 26 balls beyond him, drawn near by the long glass: whole, clear
// of the top edge, on the line of his point and about half his width (the old near lens, 3 balls behind him with a wide glass, made it a dash a quarter
// of his width at the top edge: SEEN by pin_s04 and planner A; a door as wide as he would need a lens 29 balls behind him). THE LENS IS NEVER AT REST
// (T63 d): from the cut it creeps toward him, and faster from the frame the door lights. From `hold` frames after click 3 it goes with him (T63 e): it
// travels up the table after him by `go` of his way and keeps its look on him, so with the long glass he is never under an eighth of the height.
export const SHOULDER = {
  // the lens's place from him on the click: degrees round to the table's right of the line from HQ's door through him (less than 0 is to its left), degrees up, balls off, the glass
  round: 12, up: 20, far: 8, fov: 27.5,
  // the creep: how much further off it stands on the cut and on the frame the door lights, as a share of `far`
  cut: 0.16, lit: 0.12,
  // his place in the frame while he is held
  sx: 0.45, sy: 0.82,
  // after the click the flipper's answer and he stay in the picture as it stands this many frames (T48 point 6: a blow is seen two frames running)
  hold: 2,
  // then the lens goes with him: by this share of his way, taken up over this many frames; and his place in the frame goes to this
  go: 0.8, over: 6, sxGone: 0.45, syGone: 0.74
}
const doorLitAt = (take: Take): number => Math.min(at(take, 'click3'), Math.max(at(take, 'shoulder'), take.frameOf('doorLit')))
export const shoulder = (take: Take, n: number): View => {
  const cut = at(take, 'shoulder'), lit = doorLitAt(take), click = at(take, 'click3'), gone = click + SHOULDER.hold
  const home = ball(take, click)
  const back = (Math.atan2(home[0] - DOORWAY[0], DOORWAY[1] - home[1]) * 180) / Math.PI
  // how far off: from the cut to the light slowly, from the light to the click faster, and on after the click at the same pace (never at rest)
  const pace = lit > cut ? (SHOULDER.cut - SHOULDER.lit) / (lit - cut) : 0
  const press = click > lit ? SHOULDER.lit / (click - lit) : 0
  const more = n < lit ? SHOULDER.lit + pace * (lit - n) : SHOULDER.lit - press * (n - lit)
  const stood = off(home, back - SHOULDER.round, SHOULDER.up, SHOULDER.far * (1 + more))
  if (n <= gone) return { eye: stood, at: aim(stood, home, SHOULDER.sx, SHOULDER.sy, SHOULDER.fov), fov: SHOULDER.fov, sharp: home, open: 0 }
  const c = evened(take, n, 1)
  const k = eased(n, gone, gone + SHOULDER.over)
  const eye = add(stood, mul(sub(c, home), SHOULDER.go * k))
  const held = aim(stood, home, SHOULDER.sx, SHOULDER.sy, SHOULDER.fov)
  const withHim = aim(eye, c, mix(SHOULDER.sx, SHOULDER.sxGone, k), mix(SHOULDER.sy, SHOULDER.syGone, k), SHOULDER.fov)
  return { eye, at: mix3(held, withHim, k), fov: SHOULDER.fov, sharp: c, open: 0 }
}

// THE NAMES OF SEQUENCE 5 THE LENS MOVES ON (pin_s05's list of 4:24 AM, T74 d). A name the take does not carry yet falls to a share of the way between
// the two cuts round it, so every view stands on any take; no frame is typed.
export const LATE_NAMES = { ramp: 'rampThrow', top: 'arcTop', torn: 'doorTorn', roof: 'windowsRoof', land: 'winLand', drain: 'drainIn' } as const
const named = (take: Take, name: string, lo: number, hi: number, part: number): number => {
  let n = NaN
  try { n = take.frameOf(name) } catch { n = NaN }
  if (!Number.isFinite(n)) n = Math.round(lo + (hi - lo) * part)
  return Math.min(hi, Math.max(lo, n))
}
// His place evened over frames of one shot only (a path may jump on a cut).
const evenedIn = (take: Take, n: number, half: number, lo: number, hi: number): V3 => {
  let s: V3 = [0, 0, 0]
  for (let i = -half; i <= half; i++) s = add(s, ball(take, Math.min(hi, Math.max(lo, n + i))))
  return mul(s, 1 / (2 * half + 1))
}
// A number that goes from key to key at an even pace, evened over two frames either side so that no key is a kink. A sum; no memory.
const keyed = (n: number, at: number[], v: number[]): number => {
  const one = (m: number): number => {
    if (m <= at[0]!) return v[0]!
    for (let i = 1; i < at.length; i++) if (m <= at[i]!) return mix(v[i - 1]!, v[i]!, share(m, at[i - 1]!, at[i]!))
    return v[v.length - 1]!
  }
  let s = 0
  for (let i = -2; i <= 2; i++) s += one(n + i)
  return s / 5
}

// HQ, as the table lays it.
const HQ_BOX = table.models.find((m) => m.id === 'corporate.hq')
export const HQ = {
  // HQ's middle over the board and half way up it, and how tall it stands, in balls
  mid: [HQ_BOX ? HQ_BOX.box[0] + HQ_BOX.box[2] / 2 : MID, HQ_BOX ? HQ_BOX.box[1] + HQ_BOX.box[3] / 2 : Y0 + 3.35, G0 + (HQ_BOX ? HQ_BOX.h / 2 : 2)] as V3,
  tall: HQ_BOX ? HQ_BOX.h : 4
}

// VIEW 16, THE WIN: ONE VIEW AND NO CUT from s05 to the cut into the pipe (shots 5.2 to 5.5; T60, T62 C2, T66 b, e, k, T68 g, T73, T74, and T76 d's
// FIRST CHOICE: the flight's view ARRIVES at the door and becomes the door view). The lens goes with him from the first frame to the last, on the
// table's RIGHT of his way; every number of it runs from one name of the take to the next at an even pace, so no picture changes much more than the
// one before it, and the lens never rests and never brakes on a blow. It is laid from his place alone and never turns with his heading.
//  s05: it opens where the view over his shoulder stood on the click (the same place from him, the same glass), so the border is no jump.
//  THE ROAD AND THE RAMP: it widens and comes round to his side. He is held so that the Office drain's ramp, which lies nearer the lens than he,
//   stands whole under him on rampThrow and the three frames after (T62 C2, T73 a).
//  THE FLIGHT (T76 c): the lens LAGS HIS CLIMB: it stays low and from the side, so the table's face falls away under him and HE RISES IN THE FRAME
//   by over a quarter of its height to arcTop, HQ standing ahead of him as the goal; on the way down it catches him and closes on him.
//  THE DOOR: low behind him on the right. The door's gold post stands half a ball to the LEFT of his way (9.5 across, he at 10): from the right the
//   post is behind his line and cannot cross his glass (T73 c; settled with pin_s05 by projection). The lens closes on him all the way in: THROWN
//   FORWARD WITH HIM THROUGH THE DOORWAY (T66 e); on the blow he is over a quarter of the frame's height.
//  THE CLIMB: the lens rides his height, so it RISES UP HQ'S FRONT AT HIS PACE and is at the roof with him on windowsRoof (T66 b); it comes level
//   with him and draws slowly off, so the floor he is passing stands whole across the picture.
//  THE WAY OUT: he leaps off the roof TOWARD the lens; it gives way before him down the table and climbs over him, looking back up the table and
//   down at him: HQ paying out behind him, the carpet, the gap of the dead Corporate flippers and the drain's gate under him as he reaches them
//   (T66 k), and he is seen going INTO the drain from above.
export const WIN = {
  // at: s05 (the first four are read from the view over his shoulder), rampThrow, three frames after it, arcTop, the blow, the first window, the roof, the landing, the last frame before the pipe
  // degrees round (180 is straight down the table from him; less is to the table's right)
  round: [0, 170, 170, 146, 148, 156, 162, 174, 178],
  // degrees up from him (under 0: the lens is lower than he. To the ramp and three frames on it stays LOW, under the Street's highway wire, which crosses the
  // whole Street 2 to 4 balls over its floor on trestles, and goes through the gap between two trestles that he goes through: from over the wire the wire lay
  // across him on 5 frames, and from further right a trestle's legs on 3, SEEN drawn)
  up: [0, 2, -11, 0, 18, 12, 4, 40, 58],
  // balls off
  far: [0, 7, 8, 6.2, 4.7, 4.1, 5.2, 7.0, 6.4],
  // the glass
  fov: [0, 38, 40, 50, 40, 40, 46, 48, 46],
  // his place in the frame, across and down
  sx: [0, 0.5, 0.48, 0.46, 0.48, 0.5, 0.5, 0.5, 0.5],
  sy: [0, 0.57, 0.26, 0.25, 0.54, 0.56, 0.52, 0.3, 0.42],
  // the ramp stands whole so many frames after the throw; his place is evened over so many frames either side
  after: 3, even: 2,
  // the frames over which the ride grows out of the view over his shoulder (measured: a snap onto him on the border moved the lens 91 pixels in one frame, 2 before and 37 after)
  join: 8
}
export const roofAt = (take: Take): number => named(take, LATE_NAMES.roof, at(take, 'jackpot'), at(take, 'tube') - 1, 0.6)
export const winRide = (take: Take, n: number): View => {
  const W = WIN
  const a = at(take, 'flight'), end = at(take, 'tube') - 1
  const strike = Math.min(end, Math.max(a, at(take, 'hqStrike'))), first = Math.min(end, Math.max(strike, at(take, 'jackpot')))
  const ramp = named(take, LATE_NAMES.ramp, a, strike, 0.3), top = named(take, LATE_NAMES.top, Math.min(strike, ramp + W.after), strike, 0.55)
  const roof = Math.max(first, roofAt(take)), land = named(take, LATE_NAMES.land, roof, end, 0.45)
  const keys = [a, ramp, Math.min(top, ramp + W.after), top, strike, first, roof, land, end]
  // where the view over his shoulder stood from him on the click
  const click = at(take, 'click3'), home = ball(take, click)
  const back = (Math.atan2(home[0] - DOORWAY[0], DOORWAY[1] - home[1]) * 180) / Math.PI
  const from = { round: back - SHOULDER.round, up: SHOULDER.up, far: SHOULDER.far, fov: SHOULDER.fov, sx: SHOULDER.sx, sy: SHOULDER.sy }
  const k = (name: 'round' | 'up' | 'far' | 'fov' | 'sx' | 'sy'): number => keyed(n, keys, [from[name], ...W[name].slice(1)])
  const c = evenedIn(take, n, W.even, a, end)
  const fov = k('fov')
  const eye = off(c, k('round'), k('up'), k('far'))
  const ride: View = { eye, at: aim(eye, c, k('sx'), k('sy'), fov), fov, sharp: ball(take, Math.min(end, Math.max(a, n))), open: 0 }
  // no cut and no lurch on the border: over the first `join` frames the ride grows out of the view over his shoulder, which goes on after him
  return n < a + W.join ? mixView(shoulder(take, n), ride, smooth((n - a + 1) / (W.join + 1))) : ride
}

// VIEW 20, in the outlet pipe (shot 5.6; rulings T24 and T27, the border's measures of 2:38 AM): the lens rides OVER him and a little ahead of him,
// looking almost straight down, and holds him at one place of the frame, the place today's played frame has him on its first picture, (472, 312) of 960
// by 540. The lens is turned so that the way he goes is DOWN the screen: his tip is down and the pipe's walls stream up the screen past him. On the last
// leg he goes straight down the page, so up the page is up the screen there, as on today's page, and the cut falls on that motion. His place and his way
// are read inside the shot only (before it he is in HQ, far off). On the last frames he is let `drift` of the width to the right for each frame still to
// go, because today's page slides left by that much a frame into its first played picture.
export const PIPE = {
  // how far the lens's line leans from straight down, in degrees (straight down the stage's lens cannot stand)
  lean: 11.3,
  // the ball's size of the frame's height, and the glass
  size: 0.25, fov: 35,
  // his place in the frame
  sx: 472 / 960, sy: 312 / 540,
  // his way is read over twice this many frames either side
  way: 3,
  // the lens comes square to the page over this many last frames
  square: 8,
  drift: 10 / 960, last: 2,
  open: 0
}
export const tubeRide = (take: Take, n: number): View => {
  const a = at(take, 'tube')
  const b = at(take, 'out') - 1
  const inShot = (m: number): V3 => ball(take, Math.min(b, Math.max(a, m)))
  // The lens rides on his own place of the frame, not an evened one: he is held and the pipe moves.
  const c = inShot(n)
  // His way over the page, evened: the sum of his steps either side.
  let d: V3 = [0, 0, 0]
  for (let i = 1; i <= PIPE.way * 2; i++) d = add(d, sub(inShot(n + i), inShot(n - i)))
  const way: V3 = Math.hypot(d[0], d[1]) > 1e-6 ? unit([d[0], d[1], 0]) : [0, 1, 0]
  // By the last frame the lens stands square to the page (up the page is up the screen), whatever way he then goes: the next picture is the page.
  const h = unit(mix3(way, [0, 1, 0], eased(n, b - PIPE.square, b)))
  const t = (PIPE.lean * Math.PI) / 180
  const far = farFor(PIPE.size, PIPE.fov)
  const eye = add(c, add(mul(h, far * Math.sin(t)), [0, 0, far * Math.cos(t)]))
  const sx = PIPE.sx + PIPE.drift * Math.min(PIPE.last, b + 1 - n)
  return { eye, at: aim(eye, c, sx, PIPE.sy, PIPE.fov), fov: PIPE.fov, sharp: c, open: PIPE.open }
}

// THE SHOTS of sequences 4 and 5: each view, the name it begins on and the name it ends on (the next one's beginning).
export const LATE_SHOTS: { view: string; shots: string; from: keyof typeof NAMES; to: keyof typeof NAMES; lens: (take: Take, n: number) => View }[] = [
  { view: '11 wire-ride', shots: '4.1', from: 'wire', to: 'coil', lens: wireRide },
  { view: '12 coil', shots: '4.2', from: 'coil', to: 'street', lens: coil },
  { view: '13 street-mid', shots: '4.2 4.3', from: 'street', to: 'dark', lens: streetMid },
  { view: '14 dark-flipper', shots: '4.4', from: 'dark', to: 'shoulder', lens: darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shoulder', to: 'flight', lens: shoulder },
  { view: '16 the-win', shots: '5.2 5.3 5.4 5.5', from: 'flight', to: 'tube', lens: winRide },
  { view: '20 tube-ride', shots: '5.6', from: 'tube', to: 'out', lens: tubeRide }
]
// The frame a shot begins on: the take's frame for its name.
const beginsAt = (take: Take, name: keyof typeof NAMES): number => at(take, name)
export const lateShotAt = (take: Take, n: number): (typeof LATE_SHOTS)[number] | null => {
  for (const s of LATE_SHOTS) if (n >= beginsAt(take, s.from) && n < beginsAt(take, s.to)) return s
  return null
}
export const lateViewAt = (take: Take, n: number): View | null => lateShotAt(take, n)?.lens(take, n) ?? null
export const lateLensOf = (take: Take) => (n: number): CameraPose | null => {
  const v = lateViewAt(take, n)
  return v ? poseOf(v) : null
}
// The lens of sequences 4 and 5 on the take as it stands.
export const lateLensAt = lateLensOf(standing)
