// STAND-IN of the pinball builder's take for sequence 5, so the sequence's files can be built and drawn before the take holds the span.
// It types no frame. It begins on the take's own border `s05`, runs at HIS SPEED from place to place and ENDS EARLY (the director, 2:33 AM MT Dec 4: the take
// is the clock; an early end is right, a crawl is wrong): each event lies where the way and his speed put it, or the take's own count of frames after the
// event before it where the count is a thing's own (the door resists four frames). It goes when the take holds the span.
// The ball: up the wire at 10 of 10, one thrown arc from the coil's lip onto the red carpet's foot (10, 6 of 10 at its top, falling again), up the carpet, through the door
// and into HQ, which swallows him; then the ride out (shot 5.6, a part of its own). Not searched, not the law's check.
import { MID, TH, TIER_Y, floorZ, holdOf, railAt, railLength, railOf } from '../../../table/layout'
import { EV, FULL, clamp01, type BallAt, type Fire, type P3, type St, type Take } from './s05-shape'

import { at } from '../clock'
import * as path from './path'

// Named numbers of the stand-in. Speeds are shares of 10 of 10.
export const S = {
  // The film's frames a second, and so his way in one frame at 10 of 10.
  fps: 60,
  // His speed at the top of the arc (ruling T9: 6 of 10 or more).
  top: 0.6,
  // He comes down on the red carpet's foot, this many frames of his way before the door, so that he goes up the carpet into the door and the door view
  // takes him up going up the screen (ruling T29, point 2; T36, point 3).
  roll: 6,
  // The door view is cut to this many frames after he lands.
  cut: 1,
  // His speed while the revolving door resists him (never slower than 8).
  resist: 0.8,
  // How far he runs on into the building before it holds him, balls.
  inside: 1.4,
  // The gold floods out of the door at the lens this long before the first window lights and the view is cut.
  gold: 6,
  // The jackpot, from the first window to the cut into the pipe (ruling T29, point 6: a target of 60 frames).
  jackpot: 60
}

const PACE = FULL / S.fps
const Y0 = TIER_Y[0]!
const wire = railOf('highway')
// He leaves the wire where it bends down into the coil: a little short of its end.
const WIRE_END = railLength(wire) - 1.2
const WIRE_FROM = 0.9
const wireAt = (s: number): P3 => {
  const p = railAt(wire, s)
  return [p.x, p.y, p.z + 0.5]
}
const LIP = wireAt(WIRE_END)
// The wire climbs: his way along it, measured in the air, against its length on the page.
const WIRE_STEPS = 100
let wireWay = 0
for (let i = 1; i <= WIRE_STEPS; i++) {
  const a = wireAt(WIRE_FROM + ((WIRE_END - WIRE_FROM) * (i - 1)) / WIRE_STEPS)
  const b = wireAt(WIRE_FROM + ((WIRE_END - WIRE_FROM) * i) / WIRE_STEPS)
  wireWay += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
}
const WIRE_FLAT = (WIRE_END - WIRE_FROM) / wireWay
// The revolving door: he strikes a wing where his glass first meets the door's round; HQ's doors behind it; where HQ holds him, out of sight.
const door = holdOf('corporate.revolving')
const STRIKE: P3 = [MID, Y0 + 6.1 + door.r, floorZ(0) + 0.5]
const LOBBY: P3 = [MID, Y0 + 5.02, floorZ(0) + 0.5]
const INSIDE: P3 = [MID, LOBBY[1] - S.inside, floorZ(0) + 0.5]
const LAND: P3 = [MID, STRIKE[1] + S.roll * PACE, floorZ(0) + 0.5]
const mix = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
// The take's own count of frames from one of its names to another.
const gap = (a: string, b: string): number => at(b) - at(a)

// THE FLIGHT, a thrown ball: he leaves the lip at 10 of 10, his speed over the ground is his speed at the top, and the pull is what brings him down on the carpet.
const FLAT = Math.hypot(LAND[0] - LIP[0], LAND[1] - LIP[1])
const AIR = Math.round((FLAT / (S.top * FULL)) * S.fps)
const AIR_S = AIR / S.fps
const UP0 = FULL * Math.sqrt(1 - S.top * S.top)
const PULL = (2 * (UP0 * AIR_S - (LAND[2] - LIP[2]))) / (AIR_S * AIR_S)
const flightAt = (frames: number): P3 => {
  const t = frames / S.fps
  const p = mix(LIP, LAND, frames / AIR)
  return [p[0], p[1], LIP[2] + UP0 * t - (PULL * t * t) / 2]
}
// The frame of the flight on which he crosses a line across the table (a board's near edge).
const over = (y: number): number => Math.ceil(clamp01((LIP[1] - y) / (LIP[1] - LAND[1])) * AIR)

// THE STAND-IN'S FRAMES, each from the one before it.
const IN = at(EV.in)
const SMASH = IN + Math.ceil(wireWay / PACE)
const LANDED = SMASH + AIR
const BLOW = LANDED + S.roll
const TORN = BLOW + gap(EV.blow, EV.torn)
const RESISTED = (TORN - BLOW) * S.resist * PACE
const DOORS_IN = TORN + Math.ceil(Math.max(0, STRIKE[1] - LOBBY[1] - RESISTED) / PACE)
const WINDOW = DOORS_IN + S.gold
const RIDE = WINDOW + S.jackpot
// Shot 5.6, the ride out, is a part of its own (it can be taken back alone): how many frames it lasts and where he is in it.
const RIDE_FRAMES = 0
const rideAt = (_frames: number): P3 => INSIDE
const FRAMES: Record<string, number> = {
  [EV.in]: IN,
  [EV.smash]: SMASH,
  [EV.cutSide]: SMASH + gap(EV.smash, EV.cutSide),
  [EV.office]: SMASH + over(TIER_Y[1]! + TH),
  [EV.top]: SMASH + Math.round((UP0 / PULL) * S.fps),
  [EV.corporate]: SMASH + over(Y0 + TH),
  [EV.cutLow]: LANDED + S.cut,
  [EV.blow]: BLOW,
  [EV.torn]: TORN,
  [EV.doorsIn]: DOORS_IN,
  [EV.window]: WINDOW,
  [EV.cutWide]: WINDOW,
  [EV.roof]: WINDOW + Math.round((S.jackpot * gap(EV.window, EV.roof)) / gap(EV.window, EV.cutRide)),
  [EV.cutRide]: RIDE,
  [EV.cutPage]: RIDE + RIDE_FRAMES
}
// Every other name is the take's own.
const f = (name: string): number => FRAMES[name] ?? at(name)

function place(n: number): { at: P3; carry: St } {
  if (n < SMASH) return { at: wireAt(WIRE_END - (SMASH - n) * PACE * WIRE_FLAT), carry: 'rail' }
  if (n < LANDED) return { at: flightAt(n - SMASH), carry: 'air' }
  if (n < BLOW) return { at: mix(STRIKE, LAND, (BLOW - n) / S.roll), carry: 'roll' }
  // The door resists to `doorTorn`: he goes on at eight tenths of his pace, then at all of it, to HQ's doors and on into the building, which holds him.
  const way = n < TORN ? (n - BLOW) * S.resist * PACE : RESISTED + (n - TORN) * PACE
  const whole = STRIKE[1] - INSIDE[1]
  if (n < RIDE) return { at: mix(STRIKE, INSIDE, clamp01(way / whole)), carry: way < STRIKE[1] - LOBBY[1] ? 'door' : 'held' }
  // The ride out: where the machine sends him, at one even pace to `out`. He is not slowed to meet the page.
  return { at: rideAt(n - RIDE), carry: 'tube' }
}

// His fire by the choreography: the roar from the border, stripped off him in the pipe before the cut to the white page (ruling R3 c).
const fireAt = (n: number): Fire => (n < RIDE ? 'roar' : 'none')

export const standInTake: Take = {
  frameOf: f,
  ballAt(n: number): BallAt {
    const here = place(n)
    // His speed is read off the same leg of his way, so a cut from one place to another is not a speed.
    const a = place(n - 1)
    const b = place(n + 1)
    const from = a.carry === here.carry || (a.carry !== 'tube' && here.carry !== 'tube') ? a.at : here.at
    const to = b.carry === here.carry || (b.carry !== 'tube' && here.carry !== 'tube') ? b.at : here.at
    const k = S.fps / ((from === here.at ? 0 : 1) + (to === here.at ? 0 : 1) || 1)
    const [vx, vy, vz] = [(to[0] - from[0]) * k, (to[1] - from[1]) * k, (to[2] - from[2]) * k]
    return { x: here.at[0], y: here.at[1], z: here.at[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st: here.carry, fire: fireAt(n), rate: 1 }
  },
  timeAt: (n: number): number => n / S.fps,
  rateAt: (): number => 1,
  // The revolving door has not turned before he strikes it; from the blow it turns against him (a stand-in: a third of a turn in the frames it resists).
  trackAt: (name: string, n: number): number => (name === 'door' ? (Math.max(0, Math.min(n, TORN) - BLOW) / Math.max(1, TORN - BLOW)) * ((2 * Math.PI) / 3) : 0),
  takeLength: f(EV.cutPage)
}

// The take this sequence reads: the pinball builder's path once it is built as far as the scene's last frame, the stand-in until then. Nothing else changes with it.
export const spanTake: Take = path.takeLength >= at(EV.cutPage) ? { frameOf: at, ballAt: (n) => path.ballAt(n) as BallAt, timeAt: path.timeAt, rateAt: path.rateAt, trackAt: path.trackAt, takeLength: path.takeLength } : standInTake
