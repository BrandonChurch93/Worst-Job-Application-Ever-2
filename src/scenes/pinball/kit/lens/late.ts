// PINBALL SCENE, THE LENS OF SEQUENCES 4 AND 5 (pin_pose_1, by the pinball director's second brief of 2:30 AM MT Dec 4): views 11 to 20, each a plain function of
// the take and of n. No view keeps memory, none types a frame: every moment is a name of the take (the one table of names is pin_lens's ./take.ts).
// Places are in balls as src/table/layout.ts writes them (x across from the table's left edge, y DOWN the page, z up); the take's ball is the pinball
// builder's: z is the FLOOR under him, his middle half a ball higher. Views 11 to 15, 19 and 20 are taken over from pin_lens's views.ts at 0798c4fd as they
// stood; view 16, the flight, is built anew (T22, T28, T29). Shot 5.4 CALLS pin_lens's door view (T29, point 1); it is not copied.
//
// THE CALL: `lateLensOf(take)(n)` gives the stage's camera for n from `shot4.1` to `out`, null outside. `take` is { frameOf(name), ballAt(n) }; a builder with
// a stand-in path hands in his own ballAt (z the floor under him). s04/lens.ts and s05/lens.ts call it on the take as it stands.
import type { CameraPose } from '../../../../stage/types'
import { APRON_Y, MID, TIER_Y, floorZ } from '../../../../table/layout'
import { NAMES, take as standing, type Take } from './take'
import { add, aim, eased, mix, mix3, mixView, mul, poseOf, seen, share, sub, unit, type V3, type View } from './math'
import { doorRest, wakingHome } from './views'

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

// VIEW 16, THE FLIGHT (shots 5.2 and 5.3, ONE view, one move: T22; T28; T29, points 2 and 3; the director's word of 2:39 AM). The lens flies with him on
// the LEFT of his path (the side away from the Retirement beach) and above him. On the first picture it is at his side: he is low at the right of the
// frame, HQ's door far ahead left of the middle, the lit boards between and under him. As he goes it falls in behind and above him. WHERE HE IS IN THE
// FRAME IS SET HERE AND NOT BY THE PATH: he crosses ONE way, right to left over half the frame's width, and UP the screen on every frame, toward the
// door, which stands nearly still in the frame and grows. So the view holds on any path between the two names. The ball is never under an eighth of
// the frame's height; the lens closes on him to the size the door view takes him up at (far and fov give it). His tail streams back along his path: to the lower right corner. The lens stays
// well round to his left and above his way to the end, so it is never on the line of his point (T28, point 4 b).
export const FLIGHT = {
  // where the lens is from him on the first frame and on the last: degrees round from straight behind him toward his left, degrees up, balls away, the glass
  first: { round: 62, up: 35, far: 10.2, fov: 46 },
  last: { round: 42, up: 40, far: 5.0, fov: 42 },
  // where he is in the frame on the first frame (0 to 1 across, 0 to 1 down)
  from: [0.93, 0.74] as [number, number],
  // the least he crosses, of the frame's width (T29, point 3; T36, point 1: half the width wins)
  cross: 0.5,
  // on the last frame he is this far under the place where the door view takes him up, so he is still going up the screen over the cut (T36, point 2)
  under: 0.06
}
export const flight = (take: Take, n: number): View => {
  const c = evened(take, n, 2)
  const a = at(take, 'flight')
  const b = at(take, 'carpet')
  const from = ball(take, at(take, 'smash'))
  // His way over the board, from the coil to the door: one line for the whole flight, so the lens does not swing with the arc.
  const h = unit([DOOR[0] - from[0], DOOR[1] - from[1], 0])
  const left: V3 = [h[1], -h[0], 0]
  const k = eased(n, a, b)
  const round = (mix(FLIGHT.first.round, FLIGHT.last.round, k) * Math.PI) / 180
  const up = (mix(FLIGHT.first.up, FLIGHT.last.up, k) * Math.PI) / 180
  const far = mix(FLIGHT.first.far, FLIGHT.last.far, k)
  const fov = mix(FLIGHT.first.fov, FLIGHT.last.fov, k)
  const flat = add(mul(h, -Math.cos(round)), mul(left, Math.sin(round)))
  const eye = add(c, add(mul(flat, far * Math.cos(up)), [0, 0, far * Math.sin(up)]))
  // Where the door view takes him up on the cut (read from the take and pin_lens's door view; no memory): he ends there, but never having crossed
  // less than half the width, and a little under it.
  const next = seen(doorRest(), ball(take, b))
  const to: [number, number] = [Math.min(next.x, FLIGHT.from[0] - FLIGHT.cross), Math.min(0.7, Math.max(0.3, next.y + FLIGHT.under))]
  // He moves over the frame at one even pace from the first frame to the last (no ease: he never stands in the frame).
  const t = share(n, a, b - 1)
  return { eye, at: aim(eye, c, mix(FLIGHT.from[0], to[0], t), mix(FLIGHT.from[1], to[1], t), fov), fov, sharp: c, open: 0 }
}

// VIEW 18, the door (shot 5.4 and the gold at the head of 5.5): pin_lens's door view of shot 1.3, CALLED, still (T29, point 1).
export const carpetGold = (_take: Take, _n: number): View => doorRest()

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

// THE SHOTS of sequences 4 and 5: each view, the name it begins on and the name it ends on (the next one's beginning).
export const LATE_SHOTS: { view: string; shots: string; from: keyof typeof NAMES; to: keyof typeof NAMES; lens: (take: Take, n: number) => View }[] = [
  { view: '11 wire-ride', shots: '4.1', from: 'wire', to: 'coil', lens: wireRide },
  { view: '12 coil', shots: '4.2', from: 'coil', to: 'street', lens: coil },
  { view: '13 street-mid', shots: '4.2 4.3', from: 'street', to: 'dark', lens: streetMid },
  { view: '14 dark-flipper', shots: '4.4', from: 'dark', to: 'shoulder', lens: darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shoulder', to: 'flight', lens: shoulder },
  { view: '16 flight', shots: '5.2 5.3', from: 'flight', to: 'carpet', lens: flight },
  { view: '18 carpet-gold', shots: '5.4 5.5', from: 'carpet', to: 'jackpot', lens: carpetGold },
  { view: '19 jackpot-wide', shots: '5.5', from: 'jackpot', to: 'tube', lens: jackpotWide },
  { view: '20 tube-ride', shots: '5.6', from: 'tube', to: 'out', lens: tubeRide }
]
export const lateShotAt = (take: Take, n: number): (typeof LATE_SHOTS)[number] | null => {
  for (const s of LATE_SHOTS) if (n >= take.frameOf(NAMES[s.from]) && n < take.frameOf(NAMES[s.to])) return s
  return null
}
export const lateViewAt = (take: Take, n: number): View | null => lateShotAt(take, n)?.lens(take, n) ?? null
export const lateLensOf = (take: Take) => (n: number): CameraPose | null => {
  const v = lateViewAt(take, n)
  return v ? poseOf(v) : null
}
// The lens of sequences 4 and 5 on the take as it stands.
export const lateLensAt = lateLensOf(standing)
