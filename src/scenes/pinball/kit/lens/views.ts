// PINBALL SCENE, THE LENS KIT (pin_lens). The views of the pinball scene, each a plain function of the take and of n: no view keeps memory, none types a
// frame. Places are in balls as src/table/layout.ts writes them; the numbers of each view stand in ONE table at its head, to be tuned on pictures.
import { APRON_Y, MID, TIER_Y, floorZ } from '../../../../table/layout'
import type { Take } from './take'
import { NAMES } from './take'
import { add, aim, eased, mix, mix3, mixView, mul, share, sub, unit, type V3, type View } from './math'

const Y0 = TIER_Y[0]!
const Y1 = TIER_Y[1]!
const Y2 = TIER_Y[2]!
const G0 = floorZ(0)
const G1 = floorZ(1)
const G2 = floorZ(2)

const at = (take: Take, name: keyof typeof NAMES): number => take.frameOf(NAMES[name])
const ball = (take: Take, n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z]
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

// VIEW 1, the waking (shot 1.1): near the cup with the apron's plate behind him; rises along his look up the table; ends on the wide table.
const WAKING = { near: [3.4, -0.9, 1.5] as V3, nearAt: [-0.9, 0.2, 0.1] as V3, nearFov: 40, look: [0.9, 4.6, 2.3] as V3, lookAt: [-2.6, -6.4, 0.2] as V3, lookFov: 40, lookSet: 58, wideBy: 10 }
export const waking = (take: Take, n: number): View => {
  const cup = ball(take, at(take, 'lampPlate'))
  const near: View = { eye: add(cup, WAKING.near), at: add(cup, WAKING.nearAt), fov: WAKING.nearFov, sharp: cup, open: 6 }
  const look: View = { eye: add(cup, WAKING.look), at: add(cup, WAKING.lookAt), fov: WAKING.lookFov, sharp: cup, open: 4 }
  const set = at(take, 'cupCatch') + WAKING.lookSet
  const a = mixView(near, look, eased(n, at(take, 'lampPlate'), set))
  return mixView(a, WIDE, eased(n, set + 6, at(take, 'shot12') - WAKING.wideBy))
}

// VIEW 2, the lane (shot 1.2): the travelling lens behind him, up the lane, over the arc, down the lane out and off the slingshot.
export const laneFollow = (take: Take, n: number): View => chase(take, n)

// VIEW 3 and VIEW 18, low at the carpet's foot (shots 1.3 and 5.4): still; HQ's door about a third of the frame's width.
const CARPET = { eye: [11.0, Y0 + 9.3, G0 + 0.9] as V3, at: [9.5, Y0 + 5.0, G0 + 1.0] as V3, fov: 50, open: 4 }
const DOOR: V3 = [MID, Y0 + 5.02, G0 + 0.9]
export const carpetLow = (_take: Take, _n: number): View => ({ eye: CARPET.eye, at: CARPET.at, fov: CARPET.fov, sharp: DOOR, open: CARPET.open })
const CARPET2 = { eye: [10.7, Y0 + 10.3, G0 + 1.0] as V3, at: [9.8, Y0 + 5.0, G0 + 1.0] as V3, fov: 42, open: 4 }
export const carpetGold = (_take: Take, _n: number): View => ({ eye: CARPET2.eye, at: CARPET2.at, fov: CARPET2.fov, sharp: DOOR, open: CARPET2.open })

// VIEW 4, the first try (shot 1.4): low at the outer side of the left Corporate flipper, looking across to the right Corporate slingshot; then the lens
// tips over the board's edge and falls with him.
const TRY1 = { eye: [4.0, Y0 + 10.6, G0 + 1.2] as V3, at: [11.2, Y0 + 7.7, G0 + 0.5] as V3, fov: 44, fall: [-5.6, 1.2, 1.7] as V3, tipBefore: 6, tipAfter: 10 }
export const firstTry = (take: Take, n: number): View => {
  const c = evened(take, n, 2)
  const side: View = { eye: TRY1.eye, at: TRY1.at, fov: TRY1.fov, sharp: c, open: 4 }
  const fall: View = { eye: add(c, TRY1.fall), at: c, fov: TRY1.fov, sharp: c, open: 4 }
  const edge = at(take, 'edge1')
  return mixView(side, fall, eased(n, edge - TRY1.tipBefore, edge + TRY1.tipAfter))
}

// VIEW 5, among the cups (shots 2.1 and 2.3, one shot): closes in as the first lightning strikes.
const CUPS = { mid: [MID, Y1 + 3.9, G1 + 0.4] as V3, far: [0.4, 5.4, 2.9] as V3, near: [0.3, 3.9, 2.1] as V3, fov: 40, close: 24 }
export const cups = (take: Take, n: number): View => {
  const l = at(take, 'lightning1')
  const k = eased(n, l, l + CUPS.close)
  return { eye: add(CUPS.mid, mix3(CUPS.far, CUPS.near, k)), at: CUPS.mid, fov: CUPS.fov, sharp: CUPS.mid, open: 4 }
}

// VIEW 6, the Office's low end (shot 2.4): Thursday's `office-low`.
const OFFICE_END: View = { eye: [MID, Y1 + 15.2, 1.2], at: [MID, Y1 + 3.5, -2.0], fov: 40, open: 0 }
export const officeEnd = (_take: Take, _n: number): View => OFFICE_END

// VIEW 7, over the edge to the Street (shot 2.5): falls with him and comes round toward the firehouse.
const EDGE = { off: [1.5, 4.4, 2.7] as V3, fov: 40 }
export const edgeFall = (take: Take, n: number): View => {
  const c = evened(take, n, 3)
  return { eye: add(c, EDGE.off), at: c, fov: EDGE.fov, sharp: c, open: 5 }
}

// VIEW 8, the firehouse square-on (shot 3.1): pushes in; shakes on the two thumps and on nothing else.
const FIRED = { mouth: [5.05, Y2 + 3.8, G2 + 1.0] as V3, side: 0.3, far: 5.6, near: 4.6, fov: 35, shake: 0.07, shakeFrames: 9 }
export const firedSquare = (take: Take, n: number): View => {
  const d = mix(FIRED.far, FIRED.near, share(n, at(take, 'shot31'), at(take, 'kick')))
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
const WIRE = { back: 3.4, up: 1.7, ahead: 0.8, fov: 42, open: 5 }
export const wireRide = (take: Take, n: number): View => chase(take, n, WIRE)

// VIEW 12, the coil (shot 4.2): near, the coil filling the frame, from the table's right.
const COIL: View = { eye: [19.4, Y2 + 6.6, 2.2], at: [15.0, Y2 + 5.5, -0.9], fov: 46, open: 0 }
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
const SHOULDER = { back: 3.3, up: 1.5, ahead: 3.0, rise: 0.5, fov: 42, throwFrames: 12 }
export const shoulder = (take: Take, n: number): View => {
  const click = at(take, 'click3')
  const c = evened(take, Math.min(n, click), 2)
  const h = heading(take, click + 8, 6)
  const held: View = { eye: add(add(c, mul(h, -SHOULDER.back)), [0, 0, SHOULDER.up]), at: add(add(c, mul(h, SHOULDER.ahead)), [0, 0, SHOULDER.rise]), fov: SHOULDER.fov, sharp: c, open: 5 }
  if (n <= click) return held
  return mixView(held, chase(take, n, WIRE), eased(n, click, click + SHOULDER.throwFrames))
}

// VIEW 16, the flight from the side (shot 5.2): wide, from the table's right; he crosses half the frame's width or more, the lit Street and the Office
// under him.
const FLIGHT = { eye: [26.4, Y1 + 9.0, 5.0] as V3, at: [12.5, Y1 + 9.0, 1.0] as V3, fov: 35 }
export const flightSide = (_take: Take, _n: number): View => ({ eye: FLIGHT.eye, at: FLIGHT.at, fov: FLIGHT.fov, open: 0 })

// VIEW 17, the dive (shot 5.3): above, behind and well to the LEFT of his path (the side away from the Retirement beach); HQ's door stands ahead of him
// on the screen where view 18 has it, and he travels up the screen toward it.
const DIVE = { off: [-3.5, 5.2, 2.5] as V3, fov: 44, doorX: 0.5, doorY: 0.42 }
export const dive = (take: Take, n: number): View => {
  const c = evened(take, n, 3)
  const eye = add(c, DIVE.off)
  return { eye, at: aim(eye, DOOR, DIVE.doorX, DIVE.doorY, DIVE.fov), fov: DIVE.fov, sharp: c, open: 0 }
}

// VIEW 19, the jackpot (shot 5.5): Thursday's wide table, a slight shake as it begins.
const JACKPOT = { shake: 0.12, shakeFrames: 14 }
export const jackpotWide = (take: Take, n: number): View => {
  const t = n - at(take, 'shot55')
  const a = t >= 0 && t < JACKPOT.shakeFrames ? JACKPOT.shake * Math.exp(-t / 4) : 0
  const d: V3 = [a * Math.sin(t * 2.7), 0, a * Math.cos(t * 2.1)]
  return { eye: add(WIDE.eye, d), at: add(WIDE.at, d), fov: WIDE.fov, open: 0 }
}

// VIEW 20, in the tube (shot 5.6): the travelling lens behind him.
const TUBE = { back: 3.2, up: 1.6, ahead: 0.8, fov: 48, open: 5 }
export const tubeRide = (take: Take, n: number): View => chase(take, n, TUBE)
