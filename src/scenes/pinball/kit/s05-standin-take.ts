// STAND-IN of the pinball builder's take for sequence 5, so the sequence's files can be built and drawn before the take holds the span.
// It types no frame. It begins on the take's own border `s05`, runs at HIS SPEED from place to place and ENDS EARLY (the director, 2:33 AM MT Dec 4: the take
// is the clock; an early end is right, a crawl is wrong): each event lies where the way and his speed put it, or the take's own count of frames after the
// event before it where the count is a thing's own (the door resists four frames). It goes when the take holds the span.
// The ball: up the wire at 10 of 10, one thrown arc from the coil's lip onto the red carpet's foot (10, 6 of 10 at its top, falling again), up the carpet, through the door
// and into HQ, which swallows him; then the ride out (shot 5.6, a part of its own). Not searched, not the law's check.
import { APRON_Y, MID, TH, TIER_Y, floorZ, holdOf, railAt, railLength, railOf, table } from '../../../table/layout'
import { RIDE_FRAMES, RIDE_STEP, rideAt } from './s05-pipe'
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
  // The door view is cut to this many frames before the blow (ruling T54 a: 8; the one cut between the flight and the gold, T49 a). He is still in
  // the dive on it: the carpet's foot lies only `roll` frames from the door.
  before: 8,
  lit: 4,
  // His speed while the revolving door resists him (never slower than 8).
  resist: 0.8,
  // The gold floods out of the door at the lens this long before the first window lights and the view is cut.
  gold: 6,
  // INSIDE HQ HE CLIMBS THE TOWER (ruling T47): this many frames from one floor's lighting to the next (the director's aim: 6; 4 is the least), going
  // round inside the walls at 10 of 10; the floors are counted as the light kit counts them.
  floor: 6,
  floors: 6,
  // The roof's burst throws him out at 10 of 10; he comes down on the Street's road this far below the Street's top edge, balls, and rolls down the
  // middle to the gate between the flippers, under the apron and up into the cap of today's own outlet pipe.
  clear: 1.2,
  // He strikes the pipe's cap about this many frames before the cut into the pipe, on an even frame (the film shows the scene's even frames), so
  // that the blow is in two pictures of the film before the cut (ruling T48, point 6; the director, 3:56 AM).
  knock: 4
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
// HQ's own doors go in after the revolving door is torn off, never on its frame.
const DOORS_IN = TORN + Math.max(1, Math.ceil((STRIKE[1] - LOBBY[1] - RESISTED) / PACE))
const WINDOW = DOORS_IN + S.gold

// INSIDE HQ (ruling T47): from the door he goes straight in, turns, and goes round inside the walls, climbing from the first window's frame to the roof
// on `windowsRoof`, where he is at the building's right side heading down the table. His way over the floor is fitted so that he is at 10 of 10
// throughout: the rounds' radius follows from the frames, with as many rounds as keep him inside the walls.
const hq = table.models.find((m) => m.id === 'corporate.hq')!
const HQ_MID = hq.box[1] + hq.box[3] / 2
const CLIMB = S.floor * (S.floors - 1)
const RISE = hq.h / CLIMB
// His pace over the floor while he climbs: what is left of 10 of 10 beside the rise.
const CLIMB_PACE = Math.sqrt(PACE * PACE - RISE * RISE)
const ROOF = WINDOW + CLIMB
const WAY_IN = RESISTED + (WINDOW - TORN) * PACE + CLIMB * CLIMB_PACE
const roundOf = (laps: number): number => (WAY_IN - (STRIKE[1] - HQ_MID)) / (2 * Math.PI + laps * (2 * Math.PI + 4))
let LAPS = 0
while (roundOf(LAPS) > (hq.box[3] - 1) / 2) LAPS++
const RD = roundOf(LAPS)
// The legs of his way inside, each a length and the place at a share of it: straight in, a quarter turn to the left, then the round (left end, back
// wall, right end, front wall), over and over.
const LEGS: { len: number; at: (u: number) => [number, number] }[] = [
  { len: STRIKE[1] - HQ_MID - 2 * RD, at: (u) => [MID, STRIKE[1] - u * (STRIKE[1] - HQ_MID - 2 * RD)] },
  { len: (Math.PI * RD) / 2, at: (u) => [MID - RD + RD * Math.cos((u * Math.PI) / 2), HQ_MID + 2 * RD - RD * Math.sin((u * Math.PI) / 2)] }
]
const ROUND: { len: number; at: (u: number) => [number, number] }[] = [
  { len: Math.PI * RD, at: (u) => [MID - RD - RD * Math.sin(u * Math.PI), HQ_MID + RD * Math.cos(u * Math.PI)] },
  { len: 2 * RD, at: (u) => [MID - RD + u * 2 * RD, HQ_MID - RD] },
  { len: Math.PI * RD, at: (u) => [MID + RD + RD * Math.sin(u * Math.PI), HQ_MID - RD * Math.cos(u * Math.PI)] },
  { len: 2 * RD, at: (u) => [MID + RD - u * 2 * RD, HQ_MID + RD] }
]
const ROUND_LEN = ROUND.reduce((sum, l) => sum + l.len, 0)
function insideAt(way: number): [number, number] {
  let w = way
  for (const leg of LEGS) {
    if (w < leg.len) return leg.at(w / leg.len)
    w -= leg.len
  }
  w %= ROUND_LEN
  for (const leg of ROUND) {
    if (w < leg.len) return leg.at(w / leg.len)
    w -= leg.len
  }
  return ROUND[0]!.at(0)
}
const wayIn = (n: number): number => (n < TORN ? (n - BLOW) * S.resist * PACE : RESISTED + (Math.min(n, WINDOW) - TORN) * PACE + Math.max(0, n - WINDOW) * CLIMB_PACE)

// THE WAY OUT (ruling T47): the roof's burst throws him out at 10 of 10, by the same pull as the first flight, down the middle of the table onto the
// Street's road; he rolls down it to the gate between the flippers, under the apron and up into the pipe's cap, where the climb slows him to the pipe's own pace.
const OUT_AT: P3 = [insideAt(WAY_IN)[0], insideAt(WAY_IN)[1], floorZ(0) + hq.h + 0.5]
const LAND2: P3 = [MID, TIER_Y[2]! + S.clear, floorZ(2) + 0.5]
const GATE: P3 = [MID, holdOf('street.gate').c[1], floorZ(2) + 0.5]
const UNDER: P3 = [MID, APRON_Y + 1.2, floorZ(2) + 0.5]
const CAP: P3 = rideAt(0)
const FLAT2 = Math.hypot(LAND2[0] - OUT_AT[0], LAND2[1] - OUT_AT[1])
// The low throw that reaches the road at 10 of 10: the tangent of its angle. If the road were out of reach the throw is the one that goes farthest.
const K2 = (PULL * FLAT2 * FLAT2) / (2 * FULL * FULL)
const TAN2 = (FLAT2 - Math.sqrt(Math.max(0, FLAT2 * FLAT2 - 4 * K2 * (K2 - (OUT_AT[2] - LAND2[2]))))) / (2 * K2)
const OVER2 = FULL / Math.hypot(1, TAN2)
const AIR2 = (FLAT2 / OVER2) * S.fps
const ROLL2 = Math.hypot(GATE[1] - LAND2[1]) + Math.hypot(UNDER[1] - GATE[1])
const UP2 = Math.hypot(CAP[0] - UNDER[0], CAP[1] - UNDER[1], CAP[2] - UNDER[2])
// Up into the cap he is slowed evenly from his pace to the pipe's; the roll takes up what is left to a whole frame, a hair under 10 of 10.
const UP2_FRAMES = (2 * UP2) / (PACE + RIDE_STEP)
const OUT_FRAMES = Math.ceil(AIR2 + ROLL2 / PACE + UP2_FRAMES)
const ROLL2_FRAMES = OUT_FRAMES - AIR2 - UP2_FRAMES
const ROLL2_PACE = ROLL2 / ROLL2_FRAMES
const RIDE = ROOF + OUT_FRAMES
function outAt(frames: number): { at: P3; carry: St } {
  if (frames < AIR2) {
    const t = frames / S.fps
    const p = mix(OUT_AT, LAND2, frames / AIR2)
    return { at: [p[0], p[1], OUT_AT[2] + OVER2 * TAN2 * t - (PULL * t * t) / 2], carry: 'air' }
  }
  const way = (frames - AIR2) * ROLL2_PACE
  const first = GATE[1] - LAND2[1]
  if (way < ROLL2) return { at: way < first ? mix(LAND2, GATE, way / first) : mix(GATE, UNDER, (way - first) / (ROLL2 - first)), carry: 'roll' }
  const f = frames - AIR2 - ROLL2_FRAMES
  return { at: mix(UNDER, CAP, clamp01((ROLL2_PACE * f - ((ROLL2_PACE - RIDE_STEP) * f * f) / (2 * UP2_FRAMES)) / UP2)), carry: 'tube' }
}
// The film shows the scene's even frames: a cut or a blow that must be in the film's pictures is laid on the even frame at or next after its frame.
const even = (n: number): number => n + (n % 2)
const CUT_LOW = even(BLOW - S.before)
const FRAMES: Record<string, number> = {
  [EV.in]: IN,
  [EV.smash]: SMASH,
  [EV.cutSide]: SMASH + gap(EV.smash, EV.cutSide),
  [EV.office]: SMASH + over(TIER_Y[1]! + TH),
  [EV.top]: SMASH + Math.round((UP0 / PULL) * S.fps),
  // Corporate bursts on as he comes over it, and never later than `lit` frames before the cut into the door view (ruling T53 e).
  [EV.corporate]: Math.min(SMASH + over(Y0 + TH), CUT_LOW - S.lit),
  [EV.cutLow]: CUT_LOW,
  [EV.blow]: BLOW,
  [EV.torn]: TORN,
  [EV.doorsIn]: DOORS_IN,
  [EV.window]: WINDOW,
  [EV.cutWide]: WINDOW,
  [EV.roof]: ROOF,
  [EV.winLand]: ROOF + Math.ceil(AIR2),
  [EV.drain]: ROOF + Math.ceil(AIR2 + (GATE[1] - LAND2[1]) / ROLL2_PACE),
  [EV.cap]: even(RIDE - S.knock),
  [EV.cutRide]: RIDE,
  [EV.cutPage]: RIDE + RIDE_FRAMES
}
// Every other name is the take's own.
const f = (name: string): number => FRAMES[name] ?? at(name)

function place(n: number): { at: P3; carry: St } {
  if (n < SMASH) return { at: wireAt(WIRE_END - (SMASH - n) * PACE * WIRE_FLAT), carry: 'rail' }
  if (n < LANDED) return { at: flightAt(n - SMASH), carry: 'air' }
  if (n < BLOW) return { at: mix(STRIKE, LAND, (BLOW - n) / S.roll), carry: 'roll' }
  // The door resists to `doorTorn`: he goes on at eight tenths of his pace, then at all of it, through HQ's doors and round inside the building, up
  // the tower from the first window's frame to the roof.
  if (n < ROOF) {
    const way = wayIn(n)
    const [x, y] = insideAt(way)
    return { at: [x, y, floorZ(0) + 0.5 + Math.max(0, n - WINDOW) * RISE], carry: way < STRIKE[1] - LOBBY[1] ? 'door' : 'held' }
  }
  // Thrown out of the roof, down the table, into the drain.
  if (n < RIDE) return outAt(n - ROOF)
  // The ride out: where the machine sends him, at one even pace to `out`. He is not slowed to meet the page.
  return { at: rideAt(n - RIDE), carry: 'tube' }
}

// His fire by the choreography: the roar from the border, stripped off him in the pipe before the cut to the white page (ruling R3 c).
const fireAt = (n: number): Fire => (n < RIDE ? 'roar' : 'none')

export const standInTake: Take = {
  frameOf: f,
  ballAt(n: number): BallAt {
    const here = place(n)
    // His speed is read off his own way: the frame before to the frame after. He is nowhere cut from one place to another.
    const from = place(n - 1).at
    const to = place(n + 1).at
    const k = S.fps / 2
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
