// STAND-IN of the pinball builder's take for sequence 5, so the sequence's files can be built and drawn before the take exists.
// The frames typed here are the choreography's targets (v2, md5 11d22ceb) with lens notes 1; they live in this file ALONE and go with it when the take arrives.
// The ball: the wire at an even pace, one arc through the air, a straight line up the carpet and through HQ, a tube to the outlet, two laps of the bowl. Not searched, not the law's check: a line to build against.
import { HIGHWAY_TOP, MID, OUTLET, TIER_Y, floorZ, railAt, railLength, railOf } from '../../../table/layout'
import { EV, clamp01, smooth, type BallAt, type Fire, type P3, type St, type Take } from './s05-shape'

const TARGET: Record<string, number> = {
  [EV.click3]: 1380, [EV.in]: 1395, [EV.smash]: 1455, [EV.cutSide]: 1465, [EV.office]: 1485, [EV.cutPlane]: 1500, [EV.top]: 1515, [EV.corporate]: 1530, [EV.cutLow]: 1545,
  [EV.air]: 1554, [EV.blow]: 1560, [EV.torn]: 1564, [EV.doorsIn]: 1569, [EV.window]: 1590, [EV.roof]: 1630, [EV.tubeIn]: 1648, [EV.cutRide]: 1665, [EV.cutPage]: 1695,
  [EV.outlet]: 1710, [EV.bowlIn]: 1725, [EV.lap1]: 1741, [EV.lap2]: 1761, [EV.glass]: 1763, [EV.rest]: 1773, [EV.end]: 1785
}
const f = (name: string): number => {
  const n = TARGET[name]
  if (n === undefined) throw new Error(`The stand-in take has no event called "${name}"`)
  return n
}

const Y0 = TIER_Y[0]!
const Y2 = TIER_Y[2]!
const wire = railOf('highway')
// He leaves the wire where it bends down into the coil: a little short of its end.
const WIRE_END = railLength(wire) - 1.2
const WIRE_FROM = 0.9
const wireAt = (s: number): P3 => {
  const p = railAt(wire, s)
  return [p.x, p.y, p.z + 0.5]
}
const LIP = wireAt(WIRE_END)
// The carpet's foot, the revolving door, HQ's doors, the back of the building, the tube's top behind it.
const FOOT: P3 = [MID, Y0 + 7.3, floorZ(0) + 0.5]
const DOOR: P3 = [MID, Y0 + 6.1, floorZ(0) + 0.5]
const LOBBY: P3 = [MID, Y0 + 5.02, floorZ(0) + 0.5]
const BACK: P3 = [MID, Y0 + 3.0, floorZ(0) + 3.6]
const TUBE_TOP: P3 = [MID, Y0 + 1.9, floorZ(0) + 3.2]
const PIPE: P3 = [OUTLET.x, OUTLET.y - 1.6, 0.3]
const BOWL: P3 = [OUTLET.x, OUTLET.y, -0.2]
const APEX = 7.5
const LAP_R = 0.62

const mix = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]

function place(n: number): { at: P3; carry: St } {
  if (n < f(EV.smash)) return { at: wireAt(WIRE_FROM + (WIRE_END - WIRE_FROM) * clamp01((n - f(EV.in)) / (f(EV.smash) - f(EV.in)))), carry: 'rail' }
  if (n < f(EV.cutLow)) {
    // One arc: even across and up the table; its height a parabola whose top falls on `arc.top`.
    const u = (n - f(EV.smash)) / (f(EV.cutLow) - f(EV.smash))
    const top = (f(EV.top) - f(EV.smash)) / (f(EV.cutLow) - f(EV.smash))
    const p = mix(LIP, FOOT, u)
    const from = u < top ? LIP[2] : FOOT[2]
    const k = u < top ? (u - top) / top : (u - top) / (1 - top)
    return { at: [p[0], p[1], from + (APEX - from) * (1 - k * k)], carry: 'air' }
  }
  if (n < f(EV.blow)) return { at: mix(FOOT, DOOR, (n - f(EV.cutLow)) / (f(EV.blow) - f(EV.cutLow))), carry: 'roll' }
  if (n < f(EV.doorsIn)) {
    // The door resists to `door.torn`: he goes on at eight tenths of his pace there, then at all of it.
    const slow = (f(EV.torn) - f(EV.blow)) * 0.8
    const all = slow + (f(EV.doorsIn) - f(EV.torn))
    const done = n < f(EV.torn) ? (n - f(EV.blow)) * 0.8 : slow + (n - f(EV.torn))
    return { at: mix(DOOR, LOBBY, done / all), carry: 'door' }
  }
  if (n < f(EV.tubeIn)) {
    const u = (n - f(EV.doorsIn)) / (f(EV.tubeIn) - f(EV.doorsIn))
    return { at: u < 0.25 ? mix(LOBBY, [BACK[0], BACK[1] + 0.6, LOBBY[2]], u / 0.25) : u < 0.85 ? mix([BACK[0], BACK[1] + 0.6, LOBBY[2]], BACK, (u - 0.25) / 0.6) : mix(BACK, TUBE_TOP, (u - 0.85) / 0.15), carry: 'tube' }
  }
  if (n < f(EV.bowlIn)) {
    const u = (n - f(EV.tubeIn)) / (f(EV.bowlIn) - f(EV.tubeIn))
    const turn = (f(EV.outlet) - f(EV.tubeIn)) / (f(EV.bowlIn) - f(EV.tubeIn))
    return { at: u < turn ? mix(TUBE_TOP, PIPE, u / turn) : mix(PIPE, [BOWL[0], BOWL[1] - LAP_R, BOWL[2]], (u - turn) / (1 - turn)), carry: 'tube' }
  }
  if (n < f(EV.rest)) {
    // Two laps, each slower than the last, the circle closing on the middle after the second.
    const laps = n < f(EV.lap1) ? (n - f(EV.bowlIn)) / (f(EV.lap1) - f(EV.bowlIn)) : n < f(EV.lap2) ? 1 + (n - f(EV.lap1)) / (f(EV.lap2) - f(EV.lap1)) : 2
    const close = n < f(EV.lap2) ? clamp01(laps / 2) * 0.35 : 0.35 + 0.65 * smooth((n - f(EV.lap2)) / (f(EV.rest) - f(EV.lap2)))
    const a = -Math.PI / 2 + laps * 2 * Math.PI
    const r = LAP_R * (1 - close)
    return { at: [BOWL[0] + r * Math.cos(a), BOWL[1] + r * Math.sin(a), BOWL[2]], carry: 'bowl' }
  }
  return { at: BOWL, carry: 'bowl' }
}

// His fire by the choreography: the roar from the border, stripped off him in the tube before the cut to the white page (ruling R3 c).
const fireAt = (n: number): Fire => (n < f(EV.cutRide) ? 'roar' : 'none')

export const standInTake: Take = {
  frameOf: f,
  ballAt(n: number): BallAt {
    const here = place(n)
    const a = place(n - 1).at
    const b = place(n + 1).at
    const [vx, vy, vz] = [(b[0] - a[0]) * 30, (b[1] - a[1]) * 30, (b[2] - a[2]) * 30]
    return { x: here.at[0], y: here.at[1], z: here.at[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st: here.carry, fire: fireAt(n), rate: 1 }
  },
  timeAt: (n: number): number => n / 60,
  rateAt: (): number => 1,
  // The revolving door has not turned before he strikes it; after the blow it whirls with him (a stand-in: a third of a turn in the frames it resists).
  trackAt: (name: string, n: number): number => (name === 'door' ? (Math.max(0, Math.min(n, f(EV.torn)) - f(EV.blow)) / Math.max(1, f(EV.torn) - f(EV.blow))) * ((2 * Math.PI) / 3) : 0),
  takeLength: f(EV.end)
}
