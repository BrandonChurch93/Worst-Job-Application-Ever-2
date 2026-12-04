// PINBALL SCENE, THE LENS KIT (pin_lens). The views of the pinball scene, each a plain function of the take and of n: no view keeps memory, none types a
// frame. Places are in balls as src/table/layout.ts writes them; the numbers of each view stand in ONE table at its head, to be tuned on pictures.
import { APRON_Y, MID, TIER_Y, floorZ } from '../../../../table/layout'
import type { Take } from './take'
import { NAMES } from './take'
import { add, aim, eased, mix, mix3, mixView, mul, seen, share, sub, unit, type V3, type View } from './math'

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

// The lens that travels behind him: back along his way, up, looking a little ahead of him.
const CHASE = { back: 4.0, up: 2.3, ahead: 0.7, fov: 40, open: 5 }
const chase = (take: Take, n: number, k = CHASE): View => {
  const c = evened(take, n, 2)
  const h = heading(take, n)
  return { eye: add(add(c, mul(h, -k.back)), [0, 0, k.up]), at: add(c, mul(h, k.ahead)), fov: k.fov, sharp: c, open: k.open }
}

// The old wide view of the whole table (Thursday's `table-wide`).
const WIDE: View = { eye: [MID, APRON_Y + 17.4, 8.4], at: [MID, Y2 + 0.45, -1.86], fov: 35, open: 0 }

// VIEW 1, the waking (shot 1.1; ruling T25, point 1): ONE view, and he never leaves the frame. Low at the player's end, in the well at the table's foot,
// close behind his glass in the cup and a little above it, on the left of the plunger (the feed tube comes down on its right), looking UP THE TABLE over him: he is large in the lower
// foreground, the right Street flipper lies beside him on the left, the table lies beyond up to HQ at the far end. The lens does not travel the board
// and never rests: it rises and presses a little from the first frame to the last. He sinks toward it as the plunger winds, and at the launch he goes
// away from it up the lane; the cut falls where he is small up the lane.
const WAKING = {
  from: [17.0, APRON_Y + 1.85, -0.8] as V3, to: [17.15, APRON_Y + 1.7, -0.6] as V3, fov: 66, open: 2,
  // where he stands in the frame: as he comes down the feed, in the cup, and going away up the lane
  feed: [0.76, 0.34] as [number, number], cup: [0.65, 0.69] as [number, number], away: [0.55, 0.42] as [number, number],
  // how far the look goes with him while the plunger winds him down (the rest of his sinking is seen), and over how many frames it settles and lets go
  follow: 0.45, settle: 20, letGo: 6,
  // going away up the lane the lens presses in on him by its glass, so he is never small
  awayFov: 32
}
// The waking's view at a share k of its length (0 its first frame, 1 its last), looking at the place p set at (sx, sy) of the frame.
const wakingEye = (k: number): V3 => mix3(WAKING.from, WAKING.to, k)
export const wakingHome = (take: Take): View => {
  const cup = ball(take, at(take, 'cupCatch'))
  const eye = wakingEye(0)
  return { eye, at: aim(eye, cup, WAKING.cup[0], WAKING.cup[1], WAKING.fov), fov: WAKING.fov, sharp: cup, open: WAKING.open }
}
export const waking = (take: Take, n: number): View => {
  const caught = at(take, 'cupCatch')
  const launch = at(take, 'launch')
  const cup = ball(take, caught)
  const c = evened(take, n, 2)
  const eye = wakingEye(share(n, at(take, 'in'), at(take, 'lane')))
  const down = eased(n, at(take, 'in'), caught)
  const off = eased(n, launch, at(take, 'lane'))
  const follow = n < launch ? mix(1, WAKING.follow, eased(n, caught, caught + WAKING.settle)) : mix(WAKING.follow, 1, eased(n, launch, launch + WAKING.letGo))
  const sx = mix(mix(WAKING.feed[0], WAKING.cup[0], down), WAKING.away[0], off)
  const sy = mix(mix(WAKING.feed[1], WAKING.cup[1], down), WAKING.away[1], off)
  const fov = mix(WAKING.fov, WAKING.awayFov, off)
  return { eye, at: aim(eye, mix3(cup, c, follow), sx, sy, fov), fov, sharp: c, open: WAKING.open }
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

// VIEW 3, the door (shot 1.3; T25 point 5 and its rider, points 2 and 3): cut in on the lane's foot, BEFORE the slingshot. It opens wide from the
// carpet's foot: the left slingshot, his run and the door in one view. From the door's blow it presses in on him through the three turns, quicker as
// the door quickens, and comes round a little as it does; it never stands still. It ends low below the carpet's foot, the door's whole circle in frame
// and the tips of the two Corporate flippers in the lower corners (the left one is the one that lights); at the throw he comes out at the lens and it
// gives way before him a little.
const DOORVIEW = { eye: [10.3, Y0 + 13.1, G0 + 1.65] as V3, at: [9.6, Y0 + 6.0, G0 + 0.3] as V3, fov: 37, open: 3 }
const DOORWIDE = { eye: [8.3, Y0 + 14.7, G0 + 3.4] as V3, at: [8.0, Y0 + 5.7, G0 + 0.4] as V3, creep: 0.12, quicken: 1.6, back: [0.0, 0.9, 0.35] as V3 }
export const doorRest = (): View => ({ eye: DOORVIEW.eye, at: DOORVIEW.at, fov: DOORVIEW.fov, sharp: [9.5, Y0 + 6.1, G0 + 0.5], open: DOORVIEW.open })
export const doorPress = (take: Take, n: number): View => {
  const rest = doorRest()
  const strike = at(take, 'doorStrike')
  const thrown = at(take, 'doorThrow')
  // How far in: a slow creep from the cut to the blow, then the press, quickening to the throw.
  const k = n < strike ? DOORWIDE.creep * share(n, at(take, 'door'), strike) : DOORWIDE.creep + (1 - DOORWIDE.creep) * Math.pow(share(n, strike, thrown), DOORWIDE.quicken)
  const away = mul(DOORWIDE.back, share(n, thrown, at(take, 'office')))
  return { eye: add(mix3(DOORWIDE.eye, rest.eye, k), away), at: mix3(DOORWIDE.at, rest.at, k), fov: rest.fov, sharp: n < thrown ? rest.sharp : ball(take, n), open: mix(0, rest.open ?? 0, k) }
}

// VIEW 18, the same place again (shot 5.4 and the gold at the head of 5.5): the door view of shot 1.3, still.
const DOOR: V3 = [MID, Y0 + 5.02, G0 + 0.9]
export const carpetGold = (_take: Take, _n: number): View => doorRest()

// VIEW 5, among the cups (shots 2.1 and 2.3, one shot): closes in as the first lightning strikes.
const CUPS = { mid: [MID, Y1 + 3.9, G1 + 0.4] as V3, far: [0.4, 5.4, 2.9] as V3, near: [0.3, 4.2, 2.3] as V3, fov: 40, close: 24 }
export const cups = (take: Take, n: number): View => {
  const l = at(take, 'storm')
  const k = eased(n, l, l + CUPS.close)
  return { eye: add(CUPS.mid, mix3(CUPS.far, CUPS.near, k)), at: CUPS.mid, fov: CUPS.fov, sharp: CUPS.mid, open: 4 }
}

// VIEW 6, the Office's low end (shot 2.4): Thursday's `office-low`.
const OFFICE_END: View = { eye: [MID, Y1 + 15.2, 1.2], at: [MID, Y1 + 3.5, -2.7], fov: 40, open: 0 }
export const officeEnd = (_take: Take, _n: number): View => OFFICE_END

// VIEW 7, over the Office's edge to the Street (shot 2.5): falls with him and comes round toward the firehouse.
const EDGE = { off: [1.5, 4.4, 2.7] as V3, fov: 40 }
export const streetFall = (take: Take, n: number): View => {
  const c = evened(take, n, 3)
  return { eye: add(c, EDGE.off), at: c, fov: EDGE.fov, sharp: c, open: 5 }
}

// VIEW 8, the firehouse square-on (shot 3.1): pushes in; shakes on the two thumps and on nothing else.
const FIRED = { mouth: [5.05, Y2 + 3.8, G2 + 1.0] as V3, side: 0.3, far: 6.8, near: 5.6, fov: 35, shake: 0.07, shakeFrames: 9 }
export const firedSquare = (take: Take, n: number): View => {
  const d = mix(FIRED.far, FIRED.near, share(n, at(take, 'firehouse'), at(take, 'kick')))
  let dx = 0
  let dz = 0
  for (const name of ['thump1', 'thump2'] as const) {
    const t = n - at(take, name)
    if (t >= 0 && t < FIRED.shakeFrames) {
      const a = FIRED.shake * Math.exp(-t / 3)
      dx += a * Math.sin(t * 2.9)
      dz += a * Math.cos(t * 2.3)
    }
  }
  const eye: V3 = [FIRED.mouth[0] + FIRED.side + dx, FIRED.mouth[1] + d, FIRED.mouth[2] + dz]
  return { eye, at: [FIRED.mouth[0] + dx, FIRED.mouth[1], FIRED.mouth[2] + dz], fov: FIRED.fov, sharp: FIRED.mouth, open: 3 }
}

// VIEW 9, the Street from the left (shot 3.2): travels beside him.
const LEFT = { off: [-6.2, 0.9, 3.6] as V3, fov: 36 }
export const streetLeft = (take: Take, n: number): View => {
  const c = evened(take, n, 5)
  return { eye: add(c, LEFT.off), at: c, fov: LEFT.fov, sharp: c, open: 5 }
}

// VIEW 10, at the right Street flipper, from its right side (shot 3.3): still.
const TURN = { eye: [16.2, Y2 + 10.3, G2 + 1.3] as V3, at: [9.5, Y2 + 7.6, G2 + 0.4] as V3, fov: 44 }
export const turnFlipper = (take: Take, n: number): View => ({ eye: TURN.eye, at: TURN.at, fov: TURN.fov, sharp: ball(take, n), open: 4 })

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
