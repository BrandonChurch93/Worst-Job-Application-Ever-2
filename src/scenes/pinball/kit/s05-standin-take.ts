// STAND-IN of the pinball builder's take for sequence 5, so the sequence's files can be built and drawn before the take exists.
// It types no frame: each event is the take's own where the take has the name, and else the event before it plus a named number (the choreography v2 as rulings 2 changed it). It goes when the take holds the span.
// The ball: the wire at an even pace, one arc through the air, a straight line up the carpet and through HQ, a tube to the outlet, two laps of the bowl. Not searched, not the law's check: a line to build against.
import { HIGHWAY_TOP, MID, OUTLET, TIER_Y, floorZ, railAt, railLength, railOf } from '../../../table/layout'
import { EV, clamp01, type BallAt, type Fire, type P3, type St, type Take } from './s05-shape'

import { at, has } from '../clock'
import * as path from './path'

// After the cut to the page the frames are today's own; these named numbers stand in for the events read from today's path in the bowl (the sounds hang on them).
export const S: Record<string, number> = { [EV.bowlIn]: 30, [EV.rest]: 78, [EV.end]: 90 }
// Every frame is the take's, by its name. Only the bowl's three, which the take does not hold, are `out` plus a named number.
const f = (name: string): number => {
  if (has(name)) return at(name)
  const plus = S[name]
  if (plus === undefined) throw new Error(`The stand-in take has no event called "${name}"`)
  return at(EV.cutPage) + plus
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
// The revolving door, HQ's doors, the back of the building, the tube's top behind it.
const DOOR: P3 = [MID, Y0 + 6.1, floorZ(0) + 0.5]
const LOBBY: P3 = [MID, Y0 + 5.02, floorZ(0) + 0.5]
const BACK: P3 = [MID, Y0 + 3.0, floorZ(0) + 3.6]
const TUBE_TOP: P3 = [MID, Y0 + 1.9, floorZ(0) + 3.2]
const PIPE: P3 = [OUTLET.x, OUTLET.y - 1.6, 0.3]
// The top of the low fast arc, over the page: about 6 balls over the lip (rulings 2, T9).
const APEX = 7.7

const mix = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]

function place(n: number): { at: P3; carry: St } {
  if (n < f(EV.smash)) return { at: wireAt(WIRE_FROM + (WIRE_END - WIRE_FROM) * clamp01((n - f(EV.in)) / (f(EV.smash) - f(EV.in)))), carry: 'rail' }
  if (n < f(EV.blow)) {
    // One arc from the lip to the revolving door: even across and up the table; its height a parabola whose top falls on `arcTop`.
    const u = (n - f(EV.smash)) / (f(EV.blow) - f(EV.smash))
    const top = (f(EV.top) - f(EV.smash)) / (f(EV.blow) - f(EV.smash))
    const p = mix(LIP, DOOR, u)
    const from = u < top ? LIP[2] : DOOR[2]
    const k = u < top ? (u - top) / top : (u - top) / (1 - top)
    return { at: [p[0], p[1], from + (APEX - from) * (1 - k * k)], carry: 'air' }
  }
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
  // Down the glass tube to the outlet's pipe; the cut to the white page falls while he is in it.
  return { at: mix(TUBE_TOP, PIPE, clamp01((n - f(EV.tubeIn)) / (f(EV.cutPage) + S[EV.bowlIn]! - f(EV.tubeIn)))), carry: 'tube' }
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
  takeLength: f(EV.cutPage)
}

// The take this sequence reads: the pinball builder's path once it is built as far as the scene's last frame, the stand-in until then. Nothing else changes with it.
export const spanTake: Take = path.takeLength >= at(EV.cutPage) ? { frameOf: f, ballAt: (n) => path.ballAt(n) as BallAt, timeAt: path.timeAt, rateAt: path.rateAt, trackAt: path.trackAt, takeLength: path.takeLength } : standInTake
