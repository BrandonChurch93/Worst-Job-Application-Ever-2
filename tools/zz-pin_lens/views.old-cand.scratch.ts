// SCRATCH, UNREAD (order 715; pin_lens). It would replace src/scenes/pinball/kit/lens/views.ts (the read file, md5 f7393bdd5f88db6af26cc47c58f812be). Imported by nothing. Older trial of pin_lens (cand), what it is: UNKNOWN now. This file without this line: md5 ab074c9e029b2e5a1dbd0ce862dde76e.
// PINBALL SCENE, THE LENS KIT (pin_lens). The views of the pinball scene, each a plain function of the take and of n: no view keeps memory, none types a
// frame. Places are in balls as src/table/layout.ts writes them; the numbers of each view stand in ONE table at its head, to be tuned on pictures.
import { APRON_Y, MID, TIER_Y, floorZ } from '../../../../table/layout'
import type { Take } from './take'
import { NAMES } from './take'
import { add, aim, eased, len, mix, mix3, mixView, mul, seen, share, smooth, sub, unit, type V3, type View } from './math'

const smoothShare = (v: number): number => smooth(Math.max(0, Math.min(1, v)))

const Y0 = TIER_Y[0]!
const Y1 = TIER_Y[1]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G1 = floorZ(1)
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

// RULING T28, point 1, for a lens that stands: where he would be cut by the frame's edge the look goes with him just far enough that his whole glass stays
// inside, a margin clear of the edge. A plain sum on the view and his place; no memory.
const KEEP = { margin: 0.05 }
const keep = (v: View, c: V3, margin = KEEP.margin): View => {
  const s = seen(v, c)
  if (!s.ahead) return v
  const ry = s.ball / 2 + margin
  const rx = (s.ball / 2) * (9 / 16) + margin
  const x = Math.max(rx, Math.min(1 - rx, s.x))
  const y = Math.max(ry, Math.min(1 - ry, s.y))
  if (x === s.x && y === s.y) return v
  return { ...v, at: aim(v.eye, c, x, y, v.fov) }
}

// The lens that travels behind him: back along his way, up, looking a little ahead of him.
const CHASE = { back: 4.0, up: 2.3, ahead: 0.7, fov: 40, open: 5 }
const chase = (take: Take, n: number, k = CHASE): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  return { eye: add(add(c, mul(h, -k.back)), [0, 0, k.up]), at: add(c, mul(h, k.ahead)), fov: k.fov, sharp: c, open: k.open }
}

// A look by its two angles: its heading (0 is up the table, to the right is more) and how steeply it looks down, in degrees.
const angles = (eye: V3, to: V3): [number, number] => {
  const d = sub(to, eye)
  return [(Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(-d[2] / len(d)) * 180) / Math.PI]
}
const toward = (eye: V3, heading: number, down: number, far: number): V3 => {
  const h = (heading * Math.PI) / 180, d = (down * Math.PI) / 180
  return [eye[0] + Math.sin(h) * Math.cos(d) * far, eye[1] - Math.cos(h) * Math.cos(d) * far, eye[2] - Math.sin(d) * far]
}

// The old wide view of the whole table (Thursday's `table-wide`).
const WIDE: View = { eye: [MID, APRON_Y + 17.4, 8.4], at: [MID, Y2 + 0.45, -1.86], fov: 35, open: 0 }

// VIEW 1, the waking (shot 1.1; rulings T25 point 1, T31 point 2, T28): ONE view, and he never leaves the frame. It never travels the board: it stays
// in the well at the table's foot, close behind his cup, and comes round behind him. It opens above the right rail, looking down the feed tube's glass
// at him as he comes, and sinks with him into the cup (the catch is seen). On the plate's lamp it is low on the plunger's right and the picture holds
// HIM and the lit plate Unemployment Office together (the plate at the left, he large at the right). Then the look comes round with his tip, up the
// table, and the lens RISES out of the well and goes back behind him and to his left, higher than the garage's tower (T37 c point 2), so that the
// boards wake beyond him up the table with HQ's gold front in the frame past the tower, he in the lower right of the frame. It never rests: it presses and rises a little to the last frame. He sinks toward it as the plunger winds,
// and at the launch he goes away from it up the lane; the cut falls where he is small up the lane.
const WAKING = {
  // the lens's places (T38): OVER the gap where he drops from the feed into the cup, looking almost straight down, so that nothing stands between him
  // and it from the first frame; then it slides left over the table's foot, still looking down, until HE in his cup and the lit plate Unemployment
  // Office are in one picture with no black beyond the rails; then it goes back and down behind him, higher than the garage's tower, and looks up
  // the table for the boards waking one after another, HQ's gold at the top; and where it has pressed to on the last frame
  topEye: [16.5, APRON_Y + 0.0, 3.2] as V3, plateEye: [14.4, APRON_Y - 0.5, 3.9] as V3, cupEye: [18.2, APRON_Y + 4.4, 2.4] as V3, lastEye: [18.1, APRON_Y + 4.1, 2.5] as V3,
  // its look over the gap and over the plate, by its two angles (heading, down)
  topLook: [0, 80] as [number, number], plateLook: [0, 82] as [number, number],
  fov: 56, fovHigh: 60, open: 0,
  // where he stands in the frame with the table beyond him, and going away up the lane
  cup: [0.66, 0.87] as [number, number], away: [0.55, 0.42] as [number, number],
  // it slides from so many frames before the catch to so many before the plate's lamp; so many frames after the lamp it starts back and up; how far
  // the look goes with him while the plunger winds him down, and how fast it lets go at the launch
  come: [6, 2] as [number, number], hold: 12, follow: 0.45, letGo: 6, even: 0.35, creep: 0.35,
  // while it holds him and the plate it RISES evenly by so much (it is never at rest, T58 A point 2), dying away over so many frames after the hold
  rise: [0, 0.3, 0.8] as V3, riseOut: 12,
  // going away up the lane the lens presses in on him by its glass, so he is never small
  awayFov: 26
}
// the slide from over the gap to over the plate: under way from the scene's first frame (part of it even, so the lens does not stand before the catch)
const wakingDown = (take: Take, n: number): number => {
  const to = at(take, 'lampPlate') - WAKING.come[1]
  return WAKING.even * share(n, at(take, 'in'), to) + (1 - WAKING.even) * eased(n, at(take, 'cupCatch') - WAKING.come[0], to)
}
// THE TURN from straight down to low behind him is DRIVEN BY THE WIND-UP (T58 A point 4): it starts as the plunger begins to draw him back (the hold
// after the plate's lamp) and ends on the launch; the boards wake up the table in the picture while it turns
// (quickest a quarter of the way in and dying away to the launch, so that each board is in the picture as its lamps wake)
const wakingRound = (take: Take, n: number): number => {
  const t = share(n, at(take, 'lampPlate') + WAKING.hold, at(take, 'launch'))
  return 1 - Math.pow(1 - t, 4) * (1 + 4 * t)
}
const wakingEye = (take: Take, n: number): V3 => {
  const caught = at(take, 'cupCatch')
  const plate = at(take, 'lampPlate')
  const launch = at(take, 'launch')
  const down = wakingDown(take, n)
  const round = wakingRound(take, n)
  // it never rests (T58 A point 2): while it holds the plate it creeps evenly toward its next place, and after the launch it presses on to the last frame
  const m = WAKING.creep * share(n, plate - WAKING.come[1], launch) + (1 - WAKING.creep) * round
  const from = plate - WAKING.come[1]
  const held = plate + WAKING.hold
  const out = 1 - Math.pow(1 - share(n, held, held + WAKING.riseOut), 2)
  const rise = (Math.max(0, Math.min(n, held) - from) + (WAKING.riseOut / 2) * out) / (held - from + WAKING.riseOut / 2)
  const over = add(mix3(WAKING.topEye, WAKING.plateEye, down), mul(WAKING.rise, rise))
  return mix3(mix3(over, WAKING.cupEye, m), WAKING.lastEye, share(n, launch, at(take, 'lane')))
}
// Where view 1 stands on its last frame in the cup (the jackpot's last picture comes back to it).
export const wakingHome = (take: Take): View => {
  const cup = ball(take, at(take, 'launch') - 1)
  const eye = WAKING.cupEye
  return { eye, at: aim(eye, cup, WAKING.cup[0], WAKING.cup[1], WAKING.fovHigh), fov: WAKING.fovHigh, sharp: cup, open: WAKING.open }
}
export const waking = (take: Take, n: number): View => {
  if (n >= 100 && n < 150) {
    const C: number[][] = [[30, 10, 9, 29, 0.68, 0.62], [25, 15, 7, 36, 0.7, 0.62], [38, 12, 8, 32, 0.66, 0.62], [5, 42, 4.8, 46, 0.74, 0.52], [0, 30, 5, 46, 0.74, 0.6], [-20, 20, 6, 44, 0.75, 0.62], [-35, 14, 8, 40, 0.8, 0.6], [8, 28, 6.5, 50, 0.72, 0.7], [15, 20, 8, 34, 0.7, 0.66], [-10, 45, 5, 44, 0.72, 0.5], [45, 10, 10, 26, 0.6, 0.62], [20, 35, 5.5, 46, 0.72, 0.6], [50, 16, 8, 32, 0.6, 0.62]]
    const q = C[Math.floor((n - 100) / 4)]!
    const h = ball(take, n)
    const A = (q[0]! * Math.PI) / 180, E = (q[1]! * Math.PI) / 180
    const e: V3 = [h[0] + q[2]! * Math.sin(A) * Math.cos(E), h[1] + q[2]! * Math.cos(A) * Math.cos(E), h[2] + q[2]! * Math.sin(E)]
    return { eye: e, at: aim(e, h, q[4]!, q[5]!, q[3]!), fov: q[3]!, sharp: h, open: 0 }
  }
  const caught = at(take, 'cupCatch')
  const launch = at(take, 'launch')
  const plate = at(take, 'lampPlate')
  const cup = ball(take, caught)
  const c = evened(take, n, 2)
  const eye = wakingEye(take, n)
  const down = wakingDown(take, n)
  const round = wakingRound(take, n)
  const off = eased(n, launch, at(take, 'lane'))
  const follow = n < launch ? mix(1, WAKING.follow, eased(n, caught, plate)) : mix(WAKING.follow, 1, eased(n, launch, launch + WAKING.letGo))
  const place = (i: 0 | 1): number => mix(WAKING.cup[i], WAKING.away[i], off)
  // its glass closes on him quickest at the launch, so he is not under an eighth as he goes away up the lane
  const fov = mix(mix(WAKING.fov, WAKING.fovHigh, round), WAKING.awayFov, 1 - Math.pow(1 - share(n, launch, at(take, 'lane')), 2))
  const to = mix3(cup, c, follow)
  // once it is behind him its look is aimed at him
  if (round >= 1) return keep({ eye, at: aim(eye, to, place(0), place(1), fov), fov, sharp: c, open: WAKING.open }, ball(take, n))
  // before that the look goes by its two angles (a look aimed at him from straight above would wheel): from over the gap to over the plate, and from
  // there up to the look it has behind him, so the picture turns one way only
  const high = angles(WAKING.cupEye, aim(WAKING.cupEye, to, WAKING.cup[0], WAKING.cup[1], WAKING.fovHigh))
  const heading = mix(mix(WAKING.topLook[0], WAKING.plateLook[0], down), high[0], round)
  const steep = mix(mix(WAKING.topLook[1], WAKING.plateLook[1], down), high[1], round)
  return keep({ eye, at: toward(eye, heading, steep, 8), fov, sharp: c, open: WAKING.open }, ball(take, n))
}

// VIEW 2, the lane and the arc (shot 1.2; T25 point 4 and its rider, point 1): a travelling lens HIGH over him and on the inner side of the bend, off
// the lane's line. It opens behind him and to his left, so he still travels up the screen; over the top it stands down the table from him, high enough
// that HQ's tower never comes between (the tower is 4 balls tall and the lane runs 1.15 balls behind it).
const CRANE = { lane: [-2.6, 4.6, 6.2] as V3, top: [0.4, 2.0, 7.6] as V3, fov: 40, turn: [-12, 3] as [number, number], sx: 0.5, sy: 0.52 }
export const laneCrane = (take: Take, n: number): View => {
  const c = evened(take, n, 3)
  const arc = at(take, 'arc')
  const eye = add(c, mix3(CRANE.lane, CRANE.top, eased(n, arc + CRANE.turn[0], arc + CRANE.turn[1])))
  return { eye, at: aim(eye, c, CRANE.sx, CRANE.sy, CRANE.fov), fov: CRANE.fov, sharp: c, open: 0 }
}

// VIEW 3, THE DOOR VIEW (shot 1.3, and CALLED AGAIN by shot 5.4: ruling T29, point 1; T25 point 5 and its rider; T28). ONE view, built once. It is
// cut in on the lane's foot, BEFORE the slingshot, and opens wide and low from below the carpet's foot: the left slingshot, his run and the door in one
// picture, the two Corporate flippers lying across the foreground. It never stands still: it creeps in to the door's blow, then presses in on him through
// the three turns, quicker as the door quickens, by its place and by its glass, until his whole circle round the door fills the picture's height and he
// is about a third of it. At the throw he comes OUT at the lens and it gives way before him, back and up, so he is never cut by the frame's foot and
// the left Corporate flipper's tip comes into the lower foreground under him. His whole glass is kept inside the frame on every frame (T28 point 1).
// The frames it turns on are given by the caller as a DoorCall, by event names of the take; none is typed here.
// `turned` (shot 5.4, ruling T36 b point 2): the view opens turned to the right, the door at that share across the frame, and turns back to its own
// framing by the blow.
// `home` (T53 c and f): the view the front view has gone over to by `end` (the caller's wide view, so that the cut after it holds the doorway's size
// and side); the move runs evenly from `open` through the blow to `end`, so the lens does not brake on the blow's frame.
export type DoorCall = { open: number; strike: number; thrown: number; end: number; out?: boolean; turned?: number; back?: number; home?: View }
// THE DOOR FROM THE FRONT, low, for a caller that names its own frames (shot 5.4: he does not go round the door there, so nothing of the door stands
// between him and the lens, and the doorway's height is seen). It is the door view as it stood before ruling T30 g, unchanged.
const DOORF = {
  door: [9.5, Y0 + 6.1, G0 + 0.5] as V3,
  // the wide place it opens on, the near place at the throw, and how far it gives way after the throw (added to the near place)
  wide: [4.2, Y0 + 11.4, G0 + 3.2] as V3, near: [7.4, Y0 + 10.45, G0 + 2.9] as V3, back: [0.3, 5.6, -0.6] as V3,
  // by the third turn the door's outline is about half the frame's height, his whole round in frame (T37 point 1)
  fovWide: 40, fovNear: 30, fovOut: 40,
  // the share of the press done as a creep before the blow, and how much of the rest is front-loaded into the first turn
  creep: 0.1, early: 0.6,
  // how far the look goes with him: on his run in, round the door, and coming out; and where the look sits in the frame (down from the top)
  followIn: 0.5, followDoor: 0.12, followOut: 1, sy: 0.5, syOut: 0.5,
  // a ball that comes from the lens's side (shot 5.4) is never behind it: the lens stands at least this far down the table from him, and that much higher
  lead: 3.0, rise: 0, catch: 4,
  // the look hands over from him to the door from so many frames before the blow to so many after (slowly, so the picture does not brake on the blow);
  // the move back over the edge begins so many frames before the third turn's name
  hand: [2, 9] as [number, number], ahead: 1,
  open: 0
}
const doorFront = (take: Take, n: number, c: DoorCall): View => {
  const b = ball(take, n)
  const e = evened(take, n, 2)
  // How far in: a creep from the cut to the blow; then the push, which BEGINS ON THE BLOW'S FRAME and is strongest in the first turn (T37 b point 2): a
  // steady glide in and round, never braking to a stand, still moving at the throw.
  const s = share(n, c.strike, c.thrown)
  const k = n < c.strike ? DOORF.creep * Math.pow(share(n, c.open, c.strike), 2) : DOORF.creep + (1 - DOORF.creep) * (DOORF.early * (1 - (1 - s) * (1 - s)) + (1 - DOORF.early) * s)
  // The move back and over the edge begins on the third turn and is spread to the landing, so that its top speed is low (T37 c point 1: a fast move
  // of the lens smears under the film's open shutter).
  const out = c.out === false ? 0 : eased(n, c.back ?? c.thrown, c.end)
  let eye = add(mix3(DOORF.wide, DOORF.near, k), mul(DOORF.back, out))
  const short = b[1] + DOORF.lead - eye[1]
  if (short > 0) eye = add(eye, [0, short, short * DOORF.rise])
  // the LOOK catches him within a few frames of the throw (he is never out of the frame), while the lens's place gives way slowly
  const go = c.out === false ? 0 : eased(n, c.thrown, c.thrown + DOORF.catch)
  const follow = mix(mix(DOORF.followIn, DOORF.followDoor, eased(n, c.strike - DOORF.hand[0], c.strike + DOORF.hand[1])), DOORF.followOut, go)
  const fov = mix(mix(DOORF.fovWide, DOORF.fovNear, k), DOORF.fovOut, out)
  const across = c.turned === undefined ? 0.5 : mix(c.turned, 0.5, eased(n, c.open, c.strike))
  const look = aim(eye, mix3(DOORF.door, mix3(e, b, go), c.turned === undefined ? follow : follow * eased(n, c.open, c.strike)), across, mix(DOORF.sy, DOORF.syOut, go), fov)
  const v = keep({ eye, at: look, fov, sharp: b, open: DOORF.open }, b)
  return c.home ? keep(mixView(v, c.home, share(n, c.open, c.end)), b) : v
}
export const doorRest = (): View => {
  const fov = DOORF.fovNear
  return { eye: DOORF.near, at: aim(DOORF.near, DOORF.door, 0.5, DOORF.sy, fov), fov, sharp: DOORF.door, open: DOORF.open }
}

const DOORV = {
  door: [9.5, Y0 + 6.1, G0 + 0.5] as V3,
  // the wide place it opens on, the near place at the throw, and how far it gives way after the throw (added to the near place)
  // FROM ABOVE (T30 f and g): he goes round 0.75 balls from a post 2.5 balls tall between sheets 2.44 balls tall, so that from any place lower than
  // about 77 degrees the post or a sheet lies over his middle on most frames. The lens stands almost straight over the post, a little down the table
  // from it so that the picture's upright stays up the table, and comes down on the door: the wide place it opens on and the near place at the throw
  // (both measured from the door's point). After the throw it rides with its look, so far down the table from him and over him (`out`), and so the
  // picture's upright never wheels as he passes under it.
  wide: [0, 1.2, 8.5] as V3, near: [0, 0.3, 5.5] as V3, out: [0.3, 1.8, 4.8] as V3,
  fovWide: 44, fovNear: 30, fovOut: 40,
  // the share of the press done as a creep before the blow, and how much of the rest is front-loaded into the first turn
  creep: 0.1, early: 0,
  // on the cut the door stands so far down the frame, so that he, coming in from up the table, is whole in it with no turn of the lens toward him
  // (a look that leaned to him here wheeled the picture's upright 30 degrees and braked on the blow: planner A's measure); it rises to the middle
  // by so many frames after the blow
  sy: 0.5, syOpen: 0.6, hand: 9,
  // the catch: his place is evened over so many frames either side, let in from so many frames before that reach; the move out to the place over
  // the edge begins so many frames before the third turn's name and ends so many after the throw
  even: 4, catch: [0, 6] as [number, number], ahead: 1,
  open: 0
}
export const doorPress = (take: Take, n: number, call?: DoorCall): View => {
  if (call) return doorFront(take, n, call)
  const c: DoorCall = { open: at(take, 'door'), strike: at(take, 'doorStrike'), thrown: at(take, 'doorThrow'), end: at(take, 'office'), out: true, back: at(take, 'doorTurn3') - DOORV.ahead }
  const b = ball(take, n)
  // How far in: a creep from the cut to the blow; then the push, which BEGINS ON THE BLOW'S FRAME and is strongest in the first turn (T37 b point 2): a
  // steady glide in and round, never braking to a stand, still moving at the throw.
  const s = share(n, c.strike, c.thrown)
  const k = n < c.strike ? DOORV.creep * Math.pow(share(n, c.open, c.strike), 2) : DOORV.creep + (1 - DOORV.creep) * (DOORV.early * (1 - (1 - s) * (1 - s)) + (1 - DOORV.early) * s)
  // The move back and over the edge begins before the throw and is spread past it, so that its top speed is low (T37 c point 1: a fast move of the
  // lens smears under the film's open shutter).
  const out = c.out === false ? 0 : eased(n, c.back ?? c.thrown, c.thrown + DOORV.catch[1])
  // THE CATCH (T57 c): the lens's place rides his place EVENED over so many frames either side, so that it gathers speed from before the throw and
  // never goes faster than he does (a lens that waited for the throw had to overtake him, and lurched). The evened place is let in over the last
  // frames before the throw; until then the lens stands over the door.
  const go = c.out === false ? 0 : eased(n, c.thrown - DOORV.even - DOORV.catch[0], c.thrown - 1)
  const base = mix3(DOORV.door, evened(take, n, DOORV.even), go)
  const eye = add(base, mix3(mix3(DOORV.wide, DOORV.near, k), DOORV.out, out))
  const fov = mix(mix(DOORV.fovWide, DOORV.fovNear, k), DOORV.fovOut, out)
  // THE LOOK and the lens's place are one stiff pair: the look stays on the point the lens stands over, so the picture's upright never wheels as he
  // passes under it, on his run in, round the door or thrown. He moves in the frame; the frame does not turn to him.
  const across = c.turned === undefined ? 0.5 : mix(c.turned, 0.5, eased(n, c.open, c.strike))
  const look = aim(eye, base, across, mix(DOORV.syOpen, DOORV.sy, eased(n, c.open, c.strike + DOORV.hand)), fov)
  return keep({ eye, at: look, fov, sharp: b, open: DOORV.open }, b)
}

// VIEW 18, the same place again (shot 5.4 and the gold at the head of 5.5): the door view of shot 1.3, still.
const DOOR: V3 = [MID, Y0 + 5.02, G0 + 0.9]
export const carpetGold = (_take: Take, _n: number): View => doorRest()

// VIEW 5, the cups (shots 2.1 to 2.3, ONE view: T28 point 5; T37 point 5): there is NO CUT into it. The door view goes over the Corporate edge with
// him, he steady in the frame, lands with him on the cup's crown and IS this view from there: high over the three cups, so that none of them hides him,
// travelling part of the way with him as he is thrown from cup to cup, and pressing in as the blows quicken (from the first lightning). He is never cut
// by the frame.
const CUPS = {
  mid: [MID, Y1 + 3.9, G1 + 0.5] as V3, far: [0.4, 2.4, 6.0] as V3, near: [0.3, 1.6, 3.85] as V3, fov: 40, close: 40,
  // on the landing it is near him (he the largest clear thing in the frame, T37 b point 5) and draws back to its far place over these frames
  landed: [0.3, 1.8, 4.2] as V3, back: 36,
  // how far the lens and its look go with him over the board
  travel: 0.85, even: 5,
  // the one move out of the door view: it begins this many frames before the landing's name and is done this many after
  before: 8, after: 14
}
const cupsHigh = (take: Take, n: number): View => {
  const l = at(take, 'storm')
  const land = at(take, 'office')
  // it presses in from the moment it has drawn back, through the storm's first lightning and on (not one long look at the same three cups)
  const k = eased(n, land + CUPS.after + CUPS.back, l + CUPS.close)
  // Its place and its LOOK go together with him, evened over his throws: the look point and the lens's place are one stiff pair, so the picture's
  // upright never wheels round him as he is thrown from cup to cup; he moves in the frame, the frame does not turn.
  const c = mix3(CUPS.mid, evened(take, n, CUPS.even), CUPS.travel)
  const off = mix3(mix3(CUPS.landed, CUPS.far, eased(n, land + CUPS.after, land + CUPS.after + CUPS.back)), CUPS.near, k)
  return keep({ eye: add(c, off), at: c, fov: CUPS.fov, sharp: ball(take, n), open: 0 }, ball(take, n))
}
// THE ONE MOVE from the door into the cups (T37 point 5): from a few frames before he lands to a few after, the lens goes from the door view's place to
// the cups' place, its look held on him the whole way.
const doorToCups = (take: Take, n: number): View => {
  const land = at(take, 'office')
  const k = eased(n, land - CUPS.before, land + CUPS.after)
  const d = doorPress(take, n)
  if (k <= 0) return d
  const c = cupsHigh(take, n)
  if (k >= 1) return c
  // both are stiff pairs (the look on the point the lens stands over), so the place and the look are mixed each with its own: the picture's upright
  // does not wheel on the way over (a look aimed at him from a lens passing over him did, 25 degrees and back)
  const b = ball(take, n)
  return keep({ ...mixView(d, c, k), sharp: b, open: 0 }, b)
}
export const doorView = (take: Take, n: number): View => doorToCups(take, n)
export const cups = (take: Take, n: number): View => doorToCups(take, n)

// VIEW 6, THE SECOND FALL (shots 2.4, 2.5 and 3.1: ONE view from the triple kick to the firehouse's kick; rulings T32, T33, T35). The cut into it is on
// the triple kick's own frame. He comes at the lens between the dead Office flippers; the lens stands high over the Office's edge to one side of his
// line and gives way before him: it goes over the edge and down the table as he comes, looking back up, so that the dead left flipper with its ring
// stays in the frame above him and falls away. On the right Street slingshot's crack it SWINGS with him and travels left with him across the Street,
// and comes to rest before the firehouse's front as the door shuts on him, the door in the middle of the frame. Through the hold it stands there and
// shakes on the two thumps and on nothing else. Its places hang on HIS place, not on frames: the crack is found as the frame he is farthest down
// the table between the two names (the take has no name for it yet).
const FALL = {
  // The lens's places, high and ahead of him down the table, looking back up (pin_s02's model, SEEN by him on an every-frame strip): as he is kicked,
  // as he goes over the edge, on the crack, and at rest before the firehouse's front.
  kick: [MID + 2.4, Y1 + 11.4, G1 + 2.8] as V3, edge: [MID + 2.8, Y2 + 4.6, G2 + 3.2] as V3, crack: [MID + 2.4, Y2 + 10.9, G2 + 3.2] as V3,
  // AT REST (T59 f, ruled again by what the view must show): 10 degrees off the house's front on his right, 18 above him, 5 balls from him. From
  // there the mouth stands at its full width, the leaf's foot crosses his glass a third of a ball above his middle, and the Student Loans plate he
  // has struck stands past his left rim (MEASURED by projection: from 30 degrees off the front he hides it, from his left the bank does)
  rest: [MID - 4.2, Y2 + 8.9, G2 + 2.05] as V3, fov: 36, fovCrack: 42,
  // the swing is over so many frames BEFORE the slam, so that nothing brakes on the slam's own frame; the creep is under way by then
  early: 3,
  // his places down the table at which it stands on the first three (he turns back a little short of the third)
  kickY: Y1 + 3.85, edgeY: Y1 + 11.25, crackY: Y2 + 6.0,
  // the look leans from him toward the dead left Office flipper, more as he falls away from it, so that the flipper stays in the frame above him
  // (T35 b). Over the last frames before the crack the lean is given up for a wider glass (so many degrees more), so that the right Street
  // slingshot stands whole under him as he strikes it and the flipper's tip is still in the picture above (T32 b); and the lens draws `back` by so
  // much, down the table and up, since from nearly over the slingshot no glass holds both
  lean: 0.12, leanFar: 0.42, leanCrack: 0.06, wider: 8, widen: [12, 2] as [number, number], back: [0, 1.4, 0.5] as V3, flipper: [MID - 2.1, Y1 + 9.6, G1 + 0.3] as V3, door: [5.0, Y2 + 3.85, G2 + 0.6] as V3,
  // ACROSS THE CRACK he is held in his place in the frame: from so many frames before it the look is aimed on his true place, and his place in the
  // picture glides from where he was to his place in the hold, reached so many frames after it. The look stays on him to the end: it stops when he
  // is stopped and not before, and through the hold it holds him there while the lens creeps
  holdFrom: 3, holdTo: 10, mid: [0.5, 0.56] as [number, number],
  // on the way to the rest he sinks to so far down the picture, so that the firehouse's roof with its beacon stands whole over him in the hold
  low: 0.64,
  shake: 0.06, shakeFrames: 9, creep: 0.1
}
const crackFrame = (take: Take): number => {
  let best = at(take, 'triple')
  let most = -Infinity
  for (let n = at(take, 'triple'); n <= at(take, 'slam'); n++) {
    const y = take.ballAt(n).y
    if (y > most) { most = y; best = n }
  }
  return best
}
// How far down the table he has come, evened, as a share of the way from the kick's place to the crack's; it never goes back, so the lens does not
// jump on the crack and does not retreat after it
const fallShare = (take: Take, n: number): number => {
  const from = at(take, 'triple')
  const to = at(take, 'slam')
  let now = -Infinity
  for (let j = from; j <= Math.min(n, to); j++) now = Math.max(now, evened(take, j, 2)[1])
  return Math.max(0, Math.min(1, (now - FALL.kickY) / (FALL.crackY - FALL.kickY)))
}
// a curve through three places: p0 at u 0, p1 at u m, p2 at u 1
const through = (p0: V3, p1: V3, p2: V3, m: number, u: number): V3 => {
  const l0 = ((u - m) * (u - 1)) / (m * 1)
  const l1 = (u * (u - 1)) / (m * (m - 1))
  const l2 = (u * (u - m)) / (1 - m)
  return add(add(mul(p0, l0), mul(p1, l1)), mul(p2, l2))
}
// the fall's lens and its look by the lean alone, as it is before the crack's hold
const fallLean = (take: Take, n: number): { eye: V3; at: V3; fov: number } => {
  const c = evened(take, n, 2)
  const crack = crackFrame(take)
  const slam = at(take, 'slam')
  const arrive = slam - FALL.early
  const u = fallShare(take, n)
  const m = (FALL.edgeY - FALL.kickY) / (FALL.crackY - FALL.kickY)
  const before = through(FALL.kick, FALL.edge, FALL.crack, m, u)
  const k = eased(n, crack, arrive)
  const late = eased(n, crack - FALL.widen[0], crack - FALL.widen[1])
  // through the hold it creeps in on the firehouse's mouth, so the picture is never still and never jumps (T50 point 1)
  const eye = mix3(mix3(add(before, mul(FALL.back, late)), FALL.rest, k), FALL.door, FALL.creep * share(n, arrive - FALL.early, at(take, 'kick')))
  // the glass widens toward the crack, where he and the flipper above him are farthest apart in the frame, and closes again on the way to the rest
  const fov = mix(mix(FALL.fov, FALL.fovCrack, u) + FALL.wider * late, FALL.fov, k)
  return { eye, at: mix3(c, FALL.flipper, mix(mix(FALL.lean, FALL.leanFar, u), FALL.leanCrack, late)), fov }
}
export const secondFall = (take: Take, n: number): View => {
  const b = ball(take, n)
  const crack = crackFrame(take)
  const slam = at(take, 'slam')
  const arrive = slam - FALL.early
  const v = fallLean(take, n)
  let eye = v.eye
  let look = v.at
  const from = crack - FALL.holdFrom
  if (n > from) {
    // where the lean had him in the picture as the hold begins; from there his place glides to the middle
    const w = fallLean(take, from)
    const was = seen({ eye: w.eye, at: w.at, fov: w.fov }, ball(take, from))
    const g = eased(n, from, crack + FALL.holdTo)
    look = aim(eye, b, mix(was.x, FALL.mid[0], g), mix(mix(was.y, FALL.mid[1], g), FALL.low, eased(n, crack + FALL.holdFrom, arrive)), v.fov)
  }
  // at rest it shakes on the two thumps and on nothing else
  for (const name of ['thump1', 'thump2'] as const) {
    const t = n - at(take, name)
    if (t >= 0 && t < FALL.shakeFrames) {
      const w = FALL.shake * Math.exp(-t / 3)
      const d: V3 = [w * Math.sin(t * 2.9), 0, w * Math.cos(t * 2.3)]
      eye = add(eye, d)
      look = add(look, d)
    }
  }
  const out: View = { eye, at: look, fov: v.fov, sharp: b, open: 0 }
  // inside the firehouse he is held behind the door: the front fills the view and the look stays on it
  return n >= slam ? out : keep(out, b)
}

// VIEW 9, FROM THE KICK THROUGH THE FIRST CLICK (shots 3.2 and 3.3: ONE view; ruling T34). It looks along his way, low, from beyond the right Street
// flipper's pivot end: the flipper large in the foreground, the firehouse's door far in the frame's middle on the first picture, the gap and the plate
// Unemployment Office at the left beside the flipper. He comes at the lens and grows, an eighth of the height in the doorway and a third as he lands on
// the flipper; the lens presses a little the whole time and its glass opens as he nears. After the click it goes with him so he is never out of it.
const CLICK = {
  eye: [15.9, Y2 + 11.1, G2 + 2.6] as V3, press: [-0.5, -0.25, -0.2] as V3,
  door: [5.05, Y2 + 3.9, G2 + 0.6] as V3, land: [12.0, Y2 + 9.45, G2 + 0.8] as V3,
  fovFar: 34, fovNear: 41,
  // where the door stands in the frame on the first picture, and where the flipper's landing place stands once he is on it
  doorAt: [0.64, 0.46] as [number, number], landAt: [0.52, 0.56] as [number, number],
  // how far the look goes with him once the click has thrown him off, and over how many frames
  after: 6
}
export const kickToClick = (take: Take, n: number): View => {
  const b = ball(take, n)
  const kick = at(take, 'kick')
  const land = at(take, 'try3Land')
  const click = at(take, 'click1')
  const eye = add(CLICK.eye, mul(CLICK.press, share(n, kick, at(take, 'wire'))))
  // how near he is: 0 in the doorway, 1 on the flipper (by his place, so it holds whatever the take's frames become)
  const d0 = Math.hypot(CLICK.land[0] - CLICK.door[0], CLICK.land[1] - CLICK.door[1])
  const near = smoothShare(1 - Math.hypot(CLICK.land[0] - b[0], CLICK.land[1] - b[1]) / d0)
  const k = n < land ? near : 1
  const fov = mix(CLICK.fovFar, CLICK.fovNear, k)
  const held = aim(eye, mix3(CLICK.door, CLICK.land, k), mix(CLICK.doorAt[0], CLICK.landAt[0], k), mix(CLICK.doorAt[1], CLICK.landAt[1], k), fov)
  const gone = eased(n, click, click + CLICK.after)
  const withHim = aim(eye, b, CLICK.landAt[0], CLICK.landAt[1], fov)
  return keep({ eye, at: mix3(held, withHim, gone), fov, sharp: b, open: 0 }, b)
}

// VIEW 11, up the wire (shot 4.1): the travelling lens behind him.
const WIRE = { back: 4.0, up: 2.0, ahead: 0.8, fov: 42, open: 5 }
export const wireRide = (take: Take, n: number): View => chase(take, n, WIRE)

// VIEW 12, the coil (shot 4.2): near, the coil filling the frame, from the table's right.
const COIL: View = { eye: [20.8, Y2 + 7.3, 1.0], at: [15.2, Y2 + 5.45, G2 + 2.9], fov: 50, open: 0 }
export const coil = (_take: Take, _n: number): View => COIL

// VIEW 13, the Street (shots 4.2's tail and 4.3): drifts with HIM from its first frame, from down the table and to the right, looking up the table and
// to the left, so the sign You're Fired stands ahead of him. It is aimed by his place alone; it never follows a steel ball.
const MIDST = { off: [3.6, 5.6, 3.9] as V3, fov: 40, sx: 0.56, sy: 0.6 }
export const streetMid = (take: Take, n: number): View => {
  const c = evened(take, n, 5)
  const eye = add(c, MIDST.off)
  return { eye, at: aim(eye, c, MIDST.sx, MIDST.sy, MIDST.fov), fov: MIDST.fov, sharp: c, open: 0 }
}

// VIEW 14, the dark (shot 4.4): low at the pivot end of the right Street flipper, looking down its length to the tip, the gap and the lit plate.
const DARK = { eye: [16.4, Y2 + 7.3, G2 + 1.6] as V3, at: [10.6, Y2 + 10.4, G2 + 0.2] as V3, fov: 46 }
export const darkFlipper = (take: Take, n: number): View => ({ eye: DARK.eye, at: DARK.at, fov: DARK.fov, sharp: ball(take, n), open: 3 })

// VIEW 15, over his shoulder up the wire, then thrown after him (shots 4.5 and 5.1, ONE shot): at the click the lens becomes the travelling one.
const SHOULDER = { back: 3.6, up: 1.3, sx: 0.44, sy: 0.66, fov: 42, throwFrames: 12 }
export const shoulder = (take: Take, n: number): View => {
  const click = at(take, 'click3')
  const c = evened(take, Math.min(n, click), 2)
  const h = heading(take, click + 8, 6)
  const eye = add(add(c, mul(h, -SHOULDER.back)), [0, 0, SHOULDER.up])
  const held: View = { eye, at: aim(eye, c, SHOULDER.sx, SHOULDER.sy, SHOULDER.fov), fov: SHOULDER.fov, sharp: c, open: 5 }
  if (n <= click) return held
  return mixView(held, chase(take, n, WIRE), eased(n, click, click + SHOULDER.throwFrames))
}

// VIEW 16, the flight (shots 5.2 and 5.3, ONE view, one move: rulings 2, T22): above, behind and to the LEFT of his path (the side away from the
// Retirement beach), travelling with him. It opens wide, the lit Street under his start and HQ's gold door far ahead, and closes on him as he falls on
// the door. The door stands on the screen where view 18 has it, from the first frame to the last, and he travels up the screen toward it.
const FLIGHT = { wide: { back: 9.0, side: 1.8, up: 5.6 }, near: { back: 4.4, side: 1.5, up: 2.3 }, wideFov: 50, nearFov: 42, sx: 0.5, sy: 0.62, doorBy: 0.45 }
export const flight = (take: Take, n: number): View => {
  const c = evened(take, n, 3)
  const from = ball(take, at(take, 'smash'))
  // His way over the board, from the coil to the door; the lens stands behind him on it and to its left.
  const h = unit([DOOR[0] - from[0], DOOR[1] - from[1], 0])
  const left: V3 = [h[1], -h[0], 0]
  const k = eased(n, at(take, 'flight'), at(take, 'carpet'))
  const off = (o: { back: number; side: number; up: number }): V3 => add(add(mul(h, -o.back), mul(left, o.side)), [0, 0, o.up])
  const eye = add(c, mix3(off(FLIGHT.wide), off(FLIGHT.near), k))
  const fov = mix(FLIGHT.wideFov, FLIGHT.nearFov, k)
  // On the cut in he sits where the eye already is (the travelling lens of 5.1 left him there); from there the aim passes to the door, which by the
  // last frame stands where view 18 has it.
  const door = seen(carpetGold(take, n), DOOR)
  return { eye, at: mix3(aim(eye, c, FLIGHT.sx, FLIGHT.sy, fov), aim(eye, DOOR, door.x, door.y, fov), eased(n, at(take, 'flight'), mix(at(take, 'flight'), at(take, 'carpet'), FLIGHT.doorBy))), fov, sharp: c, open: 0 }
}

// VIEW 19, the jackpot (shot 5.5): Thursday's wide table, a slight shake as it begins; then it comes down over the table's foot to where the scene
// began, and its last frame is the waking's own view (the bookend, T25 point 2): every lamp lit and the cup empty in the foreground.
const JACKPOT = { shake: 0.12, shakeFrames: 14, hold: 0.3, over: [17.4, APRON_Y + 1.0, 5.0] as V3 }
export const jackpotWide = (take: Take, n: number): View => {
  const t = n - at(take, 'jackpot')
  const a = t >= 0 && t < JACKPOT.shakeFrames ? JACKPOT.shake * Math.exp(-t / 4) : 0
  const d: V3 = [a * Math.sin(t * 2.7), 0, a * Math.cos(t * 2.1)]
  const home = wakingHome(take)
  const from = at(take, 'jackpot')
  const to = at(take, 'tube') - 1
  const k = eased(n, mix(from, to, JACKPOT.hold), to)
  // The eye goes by a bend over the foot of the cabinet, never through it.
  const eye = add(add(mul(WIDE.eye, (1 - k) * (1 - k)), mul(JACKPOT.over, 2 * k * (1 - k))), mul(home.eye, k * k))
  return { eye: add(eye, d), at: add(mix3(WIDE.at, home.at, k), d), fov: mix(WIDE.fov, home.fov, k), sharp: home.sharp, open: mix(0, home.open ?? 0, k) }
}

// VIEW 20, in the tube (shot 5.6; ruling T24): the lens rides AHEAD of him and above, looking back at him, and holds him at one place of the frame (where
// the old page holds him on its first frame), so the tube's walls stream past him up the screen and he is cut to the pipe's mouth on that motion.
const TUBE = { lead: 4.2, up: 3.4, fov: 40, sx: 0.49, sy: 0.58, open: 4 }
export const tubeRide = (take: Take, n: number): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  const eye = add(add(c, mul(h, TUBE.lead)), [0, 0, TUBE.up])
  return { eye, at: aim(eye, c, TUBE.sx, TUBE.sy, TUBE.fov), fov: TUBE.fov, sharp: c, open: TUBE.open }
}
