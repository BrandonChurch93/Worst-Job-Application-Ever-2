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
import { add, aim, eased, mix, mix3, mixView, mul, poseOf, seen, share, sub, unit, type V3, type View } from './math'
import { doorPress, wakingHome } from './views'
import { DOORS } from '../../../../table/draw'

const Y0 = TIER_Y[0]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G2 = floorZ(2)

const at = (take: Take, name: keyof typeof NAMES): number => take.frameOf(NAMES[name])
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
  let c: V3 = [0, 0, 0]
  for (let m = from; m <= to; m++) c = add(c, ball(take, m))
  c = mul(c, 1 / (to - from + 1))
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
// line from HQ's door through him and low over it, and looks up the whole dark table through a LONG glass: he about a third of the frame's height, left
// of the middle and low; the flipper under him, seen holding him; and HQ's lit door, 26 balls beyond him, drawn near by the long glass: whole, clear
// of the top edge, on the line of his point and about half his width (the old near lens, 3 balls behind him with a wide glass, made it a dash a quarter
// of his width at the top edge: SEEN by pin_s04 and planner A; a door as wide as he would need a lens 29 balls behind him). THE LENS IS NEVER AT REST
// (T63 d): from the cut it creeps toward him, and faster from the frame the door lights. From `hold` frames after click 3 it goes with him (T63 e): it
// travels up the table after him by `go` of his way and keeps its look on him, so with the long glass he is never under an eighth of the height.
export const SHOULDER = {
  // the lens's place from him on the click: degrees round to the table's right of the line from HQ's door through him, degrees up, balls off, the glass
  round: 12, up: 20, far: 8, fov: 27.5,
  // the creep: how much further off it stands on the cut and on the frame the door lights, as a share of `far`
  cut: 0.16, lit: 0.12,
  // his place in the frame while he is held
  sx: 0.45, sy: 0.82,
  // after the click the flipper's answer and he stay in the picture as it stands this many frames (T48 point 6: a blow is seen two frames running)
  hold: 2,
  // then the lens goes with him: by this share of his way, taken up over this many frames; and his place in the frame goes to this
  go: 0.6, over: 6, sxGone: 0.48, syGone: 0.6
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

// VIEW 16, THE FLIGHT (shots 5.2 and 5.3, ONE view, one move: T22; T28; T29, points 2 and 3; T36; the director's words of 3:25 and 3:28 AM). The lens
// flies with him on the LEFT of his way (the side away from the Retirement beach) and above him, looking a little ahead and down: the board he is over
// lies in the picture ahead of him and under him as it comes back to light, and HQ's door far ahead. THE ARC IS SEEN: the lens does not ride his own
// height but the STRAIGHT LINE from his place on the view's first frame to his place on its last, so against the frame he climbs off that line and
// comes down onto it, and the boards come up to meet him. Across the frame he crosses ONE way, right to left over half the frame's width (T36), and
// that is set here and not by the path; so the view holds on any path between the two names. On the first picture the lens is behind him and to his
// left; as he goes it comes round to his side, where the door view stands, and closes to the size the door view takes him up at, so the cut is small.
// The ball is never under an eighth of the frame's height. The lens stays well round to his left and above his way to the end, so it is never on the
// line of his point (T28, point 4 b).
export const FLIGHT = {
  // where the lens is from him on the first frame and on the last: degrees round from straight behind him toward his left, degrees up, balls away, the glass
  first: { round: 50, up: 50, far: 8.2, fov: 50 },
  last: { round: 60, up: 30, far: 5.0, fov: 42 },
  // where he is in the frame on the first frame (0 to 1 across, 0 to 1 down): never in the outer tenth (T42)
  from: [0.88, 0.5] as [number, number],
  // the least he crosses, of the frame's width (T29, point 3; T36, point 1, eased to 0.45 by T52 b so that the door view takes him within a tenth)
  cross: 0.45,
  // the nearest the lens comes to him at the flight's end, in balls (the ball then about a third of the frame's height)
  nearest: 3.9,
  // and the farthest it stays from him there (the ball then a sixth)
  farthest: 7.8,
  // on the last frame he is this far under the place where the door view takes him up (T36, point 2)
  under: 0.03,
  // the most his arc lifts him off the straight line, of the frame's height: a higher arc than this and the lens rides a share of it
  arc: 0.22
}
// THE CUT FROM THE FLIGHT INTO THE DOOR VIEW (T49 a): the only cut between the flight and the gold. It falls this many frames before the blow on HQ's
// door, counted from the take's name for the blow; no frame is typed.
export const DOORCUT = { before: 8 }
export const doorCut = (take: Take): number => {
  const n = Math.max(at(take, 'flight') + 2, at(take, 'hqStrike') - DOORCUT.before)
  // on the even frame nearest (the film shows the scene's even frames), the later one of two: he is nearer the door there
  return n + (n % 2)
}
export const flight = (take: Take, n: number): View => {
  const a = at(take, 'flight')
  const b = doorCut(take)
  const c = evened(take, n, 2)
  const from = ball(take, at(take, 'smash'))
  // His way over the board, from the coil to the door: one line for the whole flight, so the lens does not swing with the arc.
  const h = unit([DOOR[0] - from[0], DOOR[1] - from[1], 0])
  const left: V3 = [h[1], -h[0], 0]
  const k = eased(n, a, b)
  const round = (mix(FLIGHT.first.round, FLIGHT.last.round, k) * Math.PI) / 180
  const up = (mix(FLIGHT.first.up, FLIGHT.last.up, k) * Math.PI) / 180
  // Where the door view takes him up on the cut, and how large (read from the take and pin_lens's door view; no memory).
  const next = seen(carpetGold(take, b), ball(take, b))
  // The lens closes on him to the size the door view takes him up at (T36, point 2: about the same size over the cut).
  const lastFar = Math.min(FLIGHT.farthest, Math.max(FLIGHT.nearest, farFor(next.ball, FLIGHT.last.fov)))
  const far = mix(FLIGHT.first.far, lastFar, k)
  const fov = mix(FLIGHT.first.fov, FLIGHT.last.fov, k)
  // He moves over the frame at one even pace from the first frame to the last (no ease: he never stands in the frame).
  const t = share(n, a, b - 1)
  // THE STRAIGHT LINE the lens rides: his height on the first frame to his height on the last, at one even pace. How high his arc stands off it at
  // the most is read from the take (a sum over the flight; no memory); if that is more than `arc` of the frame's height the lens rides a share of it.
  const z0 = ball(take, a)[2]
  const z1 = ball(take, b - 1)[2]
  const line = (m: number): number => mix(z0, z1, share(m, a, b - 1))
  let most = 0
  for (let m = a; m < b; m++) most = Math.max(most, Math.abs(ball(take, m)[2] - line(m)))
  const room = FLIGHT.arc * 2 * mix(FLIGHT.first.far, lastFar, 0.5) * Math.tan((mix(FLIGHT.first.fov, FLIGHT.last.fov, 0.5) * Math.PI) / 360)
  const rides = most > room ? 1 - room / most : 0
  const onLine = (p: V3, m: number): V3 => [p[0], p[1], line(m) + (p[2] - line(m)) * rides]
  // On the last frames the aim goes from his evened place to his own place, so he is where the view says on the frame before the cut.
  const p = mix3(c, ball(take, n), eased(n, b - 9, b - 2))
  const q = onLine(p, n)
  const flat = add(mul(h, -Math.cos(round)), mul(left, Math.sin(round)))
  const eye = add(onLine(c, n), add(mul(flat, far * Math.cos(up)), [0, 0, far * Math.sin(up)]))
  // Where the door view takes him up on the cut: he ends there, but never having crossed less than half the width, and a little under it.
  const to: [number, number] = [Math.min(next.x, FLIGHT.from[0] - FLIGHT.cross), Math.min(0.74, Math.max(0.3, next.y + FLIGHT.under))]
  return { eye, at: aim(eye, q, mix(FLIGHT.from[0], to[0], t), mix(FLIGHT.from[1], to[1], t), fov), fov, sharp: c, open: 0 }
}

// VIEW 18, the door (shot 5.4 and the gold at the head of 5.5): pin_lens's door view of shot 1.3, CALLED (T29, point 1). It opens turned to the right,
// so the door stays ahead of him and above over the cut (T36 b, point 2), and turns back to its own framing by the blow. HOW FAR it opens turned is
// read from where he is on the view's first frame: it is turned so that HE opens at `he` across the frame (T36 b: about 0.45), the door then about 0.35
// across where he lands in front of it; the door is never further left than `least` nor right of `most`. A sum over the take's names; no memory.
export const DOORCALL = { door: 0.35, he: 0.5, least: 0.0, most: 0.45, top: 0.26, wide: 6 }
const doorCall = (take: Take, turned: number) => ({ open: doorCut(take), strike: at(take, 'hqStrike'), thrown: at(take, 'jackpot'), end: at(take, 'jackpot'), out: false, turned, home: jackpotWide(take, at(take, 'jackpot')) })
// The called view with its glass opened by `wide` degrees on the cut, closing to its own glass by the frame before the blow (T53 f, point 4): on the
// cut's own frame he is still a long way from the door, and only a wider glass holds HQ's lit doorway and its carpet in the picture with him inside a
// tenth of where the flight left him. The eye is untouched.
const doorWide = (take: Take, n: number, turned: number): View => {
  const v = doorPress(take, n, doorCall(take, turned))
  return { ...v, fov: v.fov + DOORCALL.wide * (1 - eased(n, doorCut(take), at(take, 'hqStrike') - 1)) }
}
const doorCalled = (take: Take, n: number): View => {
  const open = doorCut(take)
  const here = ball(take, open)
  let turned = DOORCALL.door
  for (let i = 0; i < 3; i++) turned = Math.min(DOORCALL.most, Math.max(DOORCALL.least, turned - (seen(doorWide(take, open, turned), here).x - DOORCALL.he)))
  return doorWide(take, n, turned)
}
// The called view goes over, evenly from the cut through the blow, to the standing view of 5.5 (pin_lens's `home`, T53 c and f): on its last frame
// the doorway has that view's place, size and side, and the lens does not brake on the blow. One thing is RE-AIMED, the eye untouched (T49 a): on
// the cut he is still in the air, so the picture is let down until his glass is clear of the frame's top (he at `top` down the frame at the highest),
// and that is given back by the blow. A sum over the take's names; no memory.
export const carpetGold = (take: Take, n: number): View => {
  const open = doorCut(take)
  const strike = at(take, 'hqStrike')
  const v = doorCalled(take, n)
  const first = seen(doorCalled(take, open), ball(take, open))
  const down = Math.max(0, DOORCALL.top - first.y) * (1 - eased(n, open, strike - 1))
  if (down <= 0) return v
  const d = seen(v, DOOR)
  return { ...v, at: aim(v.eye, DOOR, d.x, d.y + down, v.fov) }
}

// VIEW 19, the jackpot (shot 5.5; rulings 3, 16 d; T28 point 1; T30 C; T44; the director's word of 3:39 AM): HQ HOLDS HIM AND FILLS THE VIEW, AND THE
// VIEW STANDS: the one picture of the scene where the lens rests, from its first frame to its last. The lens stands down the table from HQ's front, a
// little to the LEFT (the side the door view stands on, so the revolving door does not change sides over the cut) and low, looking up at it, so its windows are read floor by floor as his glow climbs inside and each floor pays: HQ a little
// over half of the frame's height, room over its roof for the burst, its doorway at its foot. No shake, no draw-back.
const HQ_BOX = table.models.find((m) => m.id === 'corporate.hq')
export const HQ = {
  // HQ's middle over the board and half way up it, and how tall it stands, in balls
  mid: [HQ_BOX ? HQ_BOX.box[0] + HQ_BOX.box[2] / 2 : MID, HQ_BOX ? HQ_BOX.box[1] + HQ_BOX.box[3] / 2 : Y0 + 3.35, G0 + (HQ_BOX ? HQ_BOX.h / 2 : 2)] as V3,
  tall: HQ_BOX ? HQ_BOX.h : 4
}
export const JACKPOT = {
  // the lens's place from HQ's middle: degrees round (180 is straight down the page), degrees up, HQ's share of the frame's height, the glass, and
  // where HQ's middle sits in the frame
  round: 196, up: 8, share: 0.54, fov: 40, sx: 0.5, sy: 0.48
}
export const jackpotWide = (_take: Take, _n: number): View => {
  const J = JACKPOT
  const far = HQ.tall / (2 * J.share * Math.tan((J.fov * Math.PI) / 360))
  const eye = off(HQ.mid, J.round, J.up, far)
  return { eye, at: aim(eye, HQ.mid, J.sx, J.sy, J.fov), fov: J.fov, sharp: HQ.mid, open: 0 }
}

// VIEW 19 b, the pay-out's way down the table (shot 5.5 from the roof's burst to the cut into the pipe; rulings T47 point 3 and T52 a): ONE view, no
// cut. On the frame the roof bursts it IS the standing view, he at the place that view has him; from there the lens leaves its stand and flies down
// the table AHEAD of him, backward, over him, looking back up the table and down at him with HQ paying out behind him: he comes AT the lens with the
// coins and gains on it, so he grows. As he falls it climbs until it looks steeply down on him (so it passes well over the wire that crosses the
// Street, and that wire is between them for the shortest time as he rolls under it), and it turns round him by the table's left side until it is
// behind him at the drain: it looks down on him and on the pipe's cap from up the table, he high in the picture, so that the table and not the dark
// beyond its foot fills it: he and the coins the bright things on the dark table. Every moment is a name of the take (windowsRoof, winLand,
// shot5.6); his place is the take's ballAt; nothing of a path is written here.
export const LATE_NAMES = { roof: 'windowsRoof', land: 'winLand' } as const
export const PAYOUT = {
  // frames over which the lens leaves its stand
  leave: 12,
  // where the lens rides from him, in the air and at the drain: degrees round from the way down the table toward the table's LEFT edge (0 is
  // straight ahead of him down the table, 90 beside him on the left edge's side, 180 behind him), degrees up, balls
  ahead: { round: 5, up: 28, far: 4.6 },
  last: { round: 125, up: 52, far: 4.6 },
  // the turn round him and the climb begin so many frames before he lands; how steeply it looks down on him as he lands
  swing: 14, landUp: 58,
  // the glass, and where he sits in the frame: once the lens rides, and at the drain
  fov: 40, sx: 0.5, sy: 0.46, syLast: 0.38
}
export const roofAt = (take: Take): number => Math.min(at(take, 'tube'), Math.max(at(take, 'jackpot'), take.frameOf(LATE_NAMES.roof)))
export const payOut = (take: Take, n: number): View => {
  const P = PAYOUT
  const roof = roofAt(take)
  const end = at(take, 'tube')
  const land = Math.min(end, Math.max(roof, take.frameOf(LATE_NAMES.land)))
  const stand = jackpotWide(take, roof)
  // his place, evened over two frames either side, never read past the cut into the pipe (a path may jump there)
  let c: V3 = [0, 0, 0]
  for (let i = -2; i <= 2; i++) c = add(c, mul(ball(take, Math.min(end - 1, Math.max(roof, n + i))), 0.2))
  const t = eased(n, land - P.swing, end - 1)
  const round = mix(P.ahead.round, P.last.round, t)
  const up = mix(mix(P.ahead.up, P.landUp, eased(n, land - P.swing, land)), P.last.up, eased(n, land, end - 1))
  const far = mix(P.ahead.far, P.last.far, t)
  // `off` counts its round from straight UP the table; ahead of him down the table is 180, and the round is added to it
  const ride = off(c, 180 + round, up, far)
  const w = eased(n, roof, roof + P.leave)
  const eye = mix3(stand.eye, ride, w)
  const was = seen(stand, ball(take, roof))
  return { eye, at: aim(eye, c, mix(was.x, P.sx, w), mix(was.y, mix(P.sy, P.syLast, t), w), P.fov), fov: mix(stand.fov, P.fov, w), sharp: c, open: 0 }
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
export const LATE_SHOTS: { view: string; shots: string; from: keyof typeof NAMES | 'roof'; to: keyof typeof NAMES | 'roof'; lens: (take: Take, n: number) => View }[] = [
  { view: '11 wire-ride', shots: '4.1', from: 'wire', to: 'coil', lens: wireRide },
  { view: '12 coil', shots: '4.2', from: 'coil', to: 'street', lens: coil },
  { view: '13 street-mid', shots: '4.2 4.3', from: 'street', to: 'dark', lens: streetMid },
  { view: '14 dark-flipper', shots: '4.4', from: 'dark', to: 'shoulder', lens: darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shoulder', to: 'flight', lens: shoulder },
  { view: '16 flight', shots: '5.2 5.3', from: 'flight', to: 'carpet', lens: flight },
  { view: '18 carpet-gold', shots: '5.4 5.5', from: 'carpet', to: 'jackpot', lens: carpetGold },
  { view: '19 jackpot-wide', shots: '5.5', from: 'jackpot', to: 'roof', lens: jackpotWide },
  { view: '19b pay-out', shots: '5.5', from: 'roof', to: 'tube', lens: payOut },
  { view: '20 tube-ride', shots: '5.6', from: 'tube', to: 'out', lens: tubeRide }
]
// The frame a shot begins on: the take's frame for its name, save the cut into the door view, which is counted back from the blow (T49 a).
const beginsAt = (take: Take, name: keyof typeof NAMES | 'roof'): number => (name === 'carpet' ? doorCut(take) : name === 'roof' ? roofAt(take) : at(take, name))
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
