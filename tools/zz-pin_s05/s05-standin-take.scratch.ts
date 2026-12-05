// scratch, unread, drawn in part only: would replace src/scenes/pinball/kit/s05-standin-take.ts (md5 04383ab2b66212660d8a7c00a74c3bce); under this line the file with a guard (a name the take does not carry is read as never coming) and one trial word, railHoldsHimTo708, which is in no committed switch file, so it is off
// STAND-IN of the pinball builder's take for sequence 5, so the sequence's files can be built and drawn before the take holds the span.
// It types no frame. It begins on the take's own border `s05`, runs at HIS SPEED from place to place and ENDS EARLY (the director, 2:33 AM MT Dec 4: the take
// is the clock; an early end is right, a crawl is wrong): each event lies on the first frame at or after the moment the way and his speed put it, or the
// take's own count of frames after the event before it where the count is a thing's own (the door resists four frames). It goes when the take holds the span.
// THE WIN'S WAY ON THE TABLE AS IT IS (rulings T60 with E to I, and T62; 4:11 to 4:18 AM MT Dec 4). From the flipper's crook, where click3 leaves him,
// straight up the Street's road to the foot of the ramp in the Street's top wall (the Office's drain); the ramp turns him onto the table's middle and
// THROWS him: he leaves its lip at 10 of 10; ONE flight under the win's pull, over the Office and the dead Corporate flippers, that comes down AT HQ's
// revolving door; the door resists and is torn; HQ takes him and carries him up the tower, unseen, the floors lighting evenly; the roof's burst throws
// him out at 10 of 10, down HQ's front onto the red carpet; down the carpet, through the gap of the dead Corporate flippers, into Corporate's drain; the
// cut; the ride out in today's own outlet pipe (shot 5.6, a part of its own). The wire and the coil are out of this span.
// Not searched, not the law's check: the lawful frames replace it as they land.
import { MID, TH, TIER_Y, floorZ, holdOf, railOf, table } from '../../../table/layout'
import { RIDE_FRAMES, RIDE_STEP, rideAt } from './s05-pipe'
import { EV, FULL, clamp01, type BallAt, type Fire, type P3, type St, type Take } from './s05-shape'

import { at as nameAt, has } from '../clock'
import * as switches from '../switches'
// A NAME THE TAKE DOES NOT CARRY NEVER COMES: its frame is read as one after the scene's last, so that every thing hung on it has not begun
// on any frame of the scene and nothing stops for want of it.
const at = (name: string): number => (has(name) ? nameAt(name) : nameAt(EV.cutPage) + 1)
import * as path from './path'
import * as before from './standin-s04-take'

// Named numbers of the stand-in. Speeds are shares of 10 of 10.
export const S = {
  // The film's frames a second, and so his way in one frame at 10 of 10.
  fps: 60,
  // THE PULL OF THE WIN'S FLIGHTS, balls a second each second (ruling T60, point 3, made exact 4:12 AM: 73.5; a ruled softening, not the machine's
  // fall of 363). In the air of the win's thrown legs nothing else acts on him (T60 F). It holds for the flight to the door and the throw from the roof.
  pull: 73.5,
  // The Office's lamps burst on this many frames after the ramp's throw (ruling T73 a: the throw's flash is seen at the ramp's lip on its own four
  // frames, not as a lift of the whole picture's light); he is well over the Office's floor by then.
  officeLit: 4,
  // His speed while the revolving door resists him (never slower than 8).
  resist: 0.8,
  // HQ CARRIES HIM UP THE TOWER (rulings T60, point 5, and T75 i): the lift takes this many frames a floor, six floors' blows (window.1 to window.6)
  // and the roof's burst as the seventh, one floor after the sixth; he goes straight up, his arrow unseen and his light seen, at the pace that
  // follows (the height by the frames: between 2 and 3 of 10), this far inside HQ's front wall, balls (the roof's burst throws him out through the
  // top of that front: T75 h).
  floor: 4,
  floors: 6,
  inside: 1,
  // He comes down from the roof on the red carpet, this far up it from its foot, balls.
  onCarpet: 0.5
}

const PACE = FULL / S.fps
// The pull, in balls a frame each frame.
const PULL_F = S.pull / (S.fps * S.fps)
const Y0 = TIER_Y[0]!
const mix = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const far = (a: P3, b: P3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
// The take's own count of frames from one of its names to another.
const gap = (a: string, b: string): number => at(b) - at(a)
// A way of straight legs: its length, and the place a length along it.
const lengthOf = (points: P3[]): number => points.slice(1).reduce((sum, p, i) => sum + far(points[i]!, p), 0)
const along = (points: P3[], way: number): P3 => {
  let w = Math.max(0, way)
  for (let i = 1; i < points.length; i++) {
    const len = far(points[i - 1]!, points[i]!)
    if (w < len || i === points.length - 1) return mix(points[i - 1]!, points[i]!, len > 0 ? w / len : 0)
    w -= len
  }
  return points[0]!
}
// A ball's middle over a place on a floor or a rail.
const over = (p: readonly number[]): P3 => [p[0]!, p[1]!, p[2]! + 0.5]

// WHERE CLICK3 LEAVES HIM: in the flipper's crook, read from the take when it holds the click, from sequence 4's stand-in until then.
const C3 = at(EV.click3)
const crook = path.takeLength > C3 ? path.ballAt(C3) : before.ballAt(before.frameOf(EV.click3))
// THE ROAD AND THE RAMP, read from the layout: from the crook straight to the foot of the Office's drain on the Street's road, up it to its lip at the
// Office's floor. The ramp snaps up under him (T60 E): he keeps 10 of 10 on it and leaves the lip at 10 of 10, the way its last slope points.
const RAMP: P3[] = railOf('chute.office').points.map(over).reverse()
const UP: P3[] = [[crook.x, crook.y, RAMP[0]![2]], ...RAMP]
const UP_WAY = lengthOf(UP)
const LIP = RAMP[RAMP.length - 1]!
const SLOPE = far(RAMP[RAMP.length - 2]!, LIP)
const OFF_FLAT = (PACE * (RAMP[RAMP.length - 2]![1] - LIP[1])) / SLOPE
const OFF_UP = (PACE * (LIP[2] - RAMP[RAMP.length - 2]![2])) / SLOPE
// The revolving door: he strikes a wing where his glass first meets the door's round; HQ's doors behind it.
const door = holdOf('corporate.revolving')
const STRIKE_Y = Y0 + 6.1 + door.r
const LOBBY_Y = Y0 + 5.02
const REST = floorZ(0) + 0.5

// THE STAND-IN'S MOMENTS, in frames and shares of a frame, each from the one before it. On the border he is one frame of his way out of the crook
// (ruling T62, C1: `s05` is the first frame of his road up the Street).
const IN = at(EV.in)
const OFF = IN - 1 + UP_WAY / PACE
// THE FLIGHT, a thrown ball under the win's pull: nothing of it is fitted. It ends where it meets the door, in the air or on the carpet.
const flightAt = (t: number): P3 => [LIP[0], LIP[1] - OFF_FLAT * t, LIP[2] + OFF_UP * t - (PULL_F * t * t) / 2]
const AIR = (LIP[1] - STRIKE_Y) / OFF_FLAT
const STRUCK = flightAt(AIR)
// His pace as he meets the door: what the rise from the lip has cost him.
const AT_DOOR = Math.sqrt(PACE * PACE - 2 * PULL_F * (STRUCK[2] - LIP[2]))
/** The ramp that throws him, for the effects of the throw: its foot on the Street's road and its lip at the Office's floor (a ball's middle over each). */
export const THROWER = { foot: RAMP[0]!, lip: LIP }
/** What the stand-in's flight comes to, for the mails and the test: the pull, the frames in the air, how high over the carpet he meets the door (balls), its top, his speed at the door (of 10). */
export const FLIGHT = { pull: S.pull, air: AIR, overCarpet: STRUCK[2] - REST, top: LIP[2] + (OFF_UP * OFF_UP) / (2 * PULL_F), atDoor: (AT_DOOR / PACE) * 10 }

const THROW = Math.ceil(OFF)
const BLOW = Math.ceil(OFF + AIR)
const TORN = BLOW + gap(EV.blow, EV.torn)
const RESISTED = (TORN - BLOW) * S.resist * PACE

// INSIDE HQ (rulings T60, point 5, and T76 a): from the torn door he goes on IN at the pace the door left him, never slower than 8 and never holding
// a place, to the foot of the lift; the lift catches him there on the first window's frame (the catch is a blow, seen: T75 i) and carries him
// straight up, one floor in `floor` frames, to the roof on `windowsRoof`.
const hq = table.models.find((m) => m.id === 'corporate.hq')!
const FRONT_Y = hq.box[1] + hq.box[3]
const CORE_Y = FRONT_Y - S.inside - 0.5
/** HQ's front, down the table, and the frames from one floor's lighting to the next: for his light climbing behind the panes (ruling T66 a). */
export const TOWER = { front: FRONT_Y, floor: S.floor, floors: S.floors }
const CLIMB = S.floor * S.floors
const RISE = hq.h / CLIMB
const CATCH_WAY = STRIKE_Y - RESISTED - CORE_Y
const CATCH = Math.max(1, Math.round(CATCH_WAY / (S.resist * PACE)))
const CATCH_PACE = CATCH_WAY / CATCH
// HQ's own doors go in after the revolving door is torn off, never on its frame.
const DOORS_IN = TORN + 1
const WINDOW = TORN + CATCH
const ROOF = WINDOW + CLIMB
// How far he has come in from the place of the blow, on frame n.
const wayIn = (n: number): number => {
  if (n < TORN) return (n - BLOW) * S.resist * PACE
  const f = Math.min(n, WINDOW) - TORN
  return RESISTED + CATCH_PACE * f
}

// THE WAY OUT (rulings T47, T60 point 6 and T62 C6): the roof's burst throws him out at 10 of 10, by the win's pull, forward and down HQ's front onto
// the red carpet; he rolls down the carpet and the table's middle, through the gap of the dead Corporate flippers, to the gate of Corporate's drain and
// down its chute, slowed to the pipe's own pace; the cut into the pipe is on the frame he is through it.
const carpet = table.flats.find((f) => f.id === 'corporate.carpet')!
const OUT_AT: P3 = [MID, CORE_Y, floorZ(0) + hq.h + 0.5]
const LAND2: P3 = [MID, carpet.box[1] + carpet.box[3] - S.onCarpet, REST]
const GATE: P3 = [MID, holdOf('corporate.gate').c[1], REST]
const CHUTE: P3[] = railOf('chute.corporate').points.map(over)
const FLAT2 = LAND2[1] - OUT_AT[1]
// The straight throw that reaches the carpet at 10 of 10: the tangent of its angle (down is under nought).
const K2 = (PULL_F * FLAT2 * FLAT2) / (2 * PACE * PACE)
const TAN2 = (FLAT2 - Math.sqrt(FLAT2 * FLAT2 - 4 * K2 * (K2 - (OUT_AT[2] - LAND2[2])))) / (2 * K2)
const OVER2 = PACE / Math.hypot(1, TAN2)
const AIR2 = FLAT2 / OVER2
const ROLL2 = GATE[1] - LAND2[1]
const DOWN2 = lengthOf([GATE, ...CHUTE])
// The film shows the scene's even frames: a cut or a blow that must be in the film's pictures is laid on the even frame at or next after its frame.
const even = (n: number): number => n + (n % 2)
// He is at the drain's gate on an even frame (a blow: it is in two of the film's pictures before the cut); the roll takes up what is left, a hair
// under 10 of 10. Down the chute he is slowed evenly from that pace to the pipe's.
const LANDED2 = ROOF + Math.ceil(AIR2)
const DRAIN = even(ROOF + Math.ceil(AIR2 + ROLL2 / PACE))
const ROLL2_PACE = ROLL2 / (DRAIN - ROOF - AIR2)
const DOWN2_FRAMES = Math.ceil((2 * DOWN2) / (ROLL2_PACE + RIDE_STEP))
const RIDE = DRAIN + DOWN2_FRAMES
function outAt(frames: number): { at: P3; carry: St } {
  if (frames < AIR2) return { at: [MID, OUT_AT[1] + OVER2 * frames, OUT_AT[2] + OVER2 * TAN2 * frames - (PULL_F * frames * frames) / 2], carry: 'air' }
  const f = frames - (DRAIN - ROOF)
  if (f < 0) return { at: mix(LAND2, GATE, ((frames - AIR2) * ROLL2_PACE) / ROLL2), carry: 'roll' }
  const pace = (2 * DOWN2) / DOWN2_FRAMES - RIDE_STEP
  return { at: along([GATE, ...CHUTE], pace * f - ((pace - RIDE_STEP) * f * f) / (2 * DOWN2_FRAMES)), carry: 'tube' }
}

// Corporate bursts on the frame he comes over its near edge, in the air (ruling T60, point 4).
const CORP = Math.ceil(OFF + (LIP[1] - (Y0 + TH)) / OFF_FLAT)
// The cut into the door view, if the lens cuts at all (ruling T76 d: first choice no cut from the throw to the roof; second, ONE cut on Corporate's
// burst's own frame, he keeping his place and side across it; the 4 after the burst and the 8 before the blow yield).
const CUT_LOW = CORP
const FRAMES: Record<string, number> = {
  [EV.in]: IN,
  // The Street bursts on as he comes up its road: the border itself (ruling T62, C1). The one view of the road and the flight starts on it (C2).
  [EV.street]: IN,
  [EV.throw]: THROW,
  [EV.office]: THROW + S.officeLit,
  [EV.top]: Math.round(OFF + OFF_UP / PULL_F),
  [EV.corporate]: CORP,
  [EV.cutLow]: CUT_LOW,
  [EV.blow]: BLOW,
  [EV.torn]: TORN,
  [EV.doorsIn]: DOORS_IN,
  [EV.window]: WINDOW,
  [EV.roof]: ROOF,
  [EV.winLand]: LANDED2,
  [EV.drain]: DRAIN,
  [EV.cutRide]: RIDE,
  [EV.cutPage]: RIDE + RIDE_FRAMES
}
// Every other name is the take's own.
const f = (name: string): number => FRAMES[name] ?? at(name)

function place(n: number): { at: P3; carry: St } {
  // Up the road to the ramp's foot, up the ramp, off its lip.
  if (n < OFF) return { at: along(UP, (n - IN + 1) * PACE), carry: 'roll' }
  if (n < BLOW) return { at: flightAt(n - OFF), carry: 'air' }
  // The door resists to `doorTorn`: he goes on at eight tenths of his pace and comes down onto the carpet; then HQ takes him: slowed to the tower's
  // pace by the foot of his way up, and carried straight up from the first window's frame to the roof.
  if (n < ROOF) {
    const way = wayIn(n)
    const sunk = STRUCK[2] + (REST - STRUCK[2]) * clamp01((n - BLOW) / (TORN - BLOW))
    return { at: [MID, STRIKE_Y - way, sunk + Math.max(0, n - WINDOW) * RISE], carry: way < STRIKE_Y - LOBBY_Y ? 'door' : n < WINDOW ? 'held' : 'house' }
  }
  // Thrown out of the roof, down HQ's front, down the carpet, into Corporate's drain.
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
    // His speed is read off his own way: the frame before to the frame after. THE ONE LEAP of the span is the cut into the pipe (ruling T62, C6: into
    // Corporate's drain, then the pipe): on its two sides his speed is read on his own side of it alone.
    const same = (m: number): boolean => m < RIDE === n < RIDE
    const from = same(n - 1) ? place(n - 1).at : here.at
    const to = same(n + 1) ? place(n + 1).at : here.at
    const k = S.fps / ((same(n - 1) ? 1 : 0) + (same(n + 1) ? 1 : 0))
    const [vx, vy, vz] = [(to[0] - from[0]) * k, (to[1] - from[1]) * k, (to[2] - from[2]) * k]
    return { x: here.at[0], y: here.at[1], z: here.at[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st: here.carry, fire: fireAt(n), rate: 1 }
  },
  timeAt: (n: number): number => n / S.fps,
  rateAt: (): number => 1,
  // The revolving door has not turned before he strikes it; from the blow it turns against him (a stand-in: a third of a turn in the frames it resists).
  trackAt: (name: string, n: number): number => (name === 'door' ? (Math.max(0, Math.min(n, TORN) - BLOW) / Math.max(1, TORN - BLOW)) * ((2 * Math.PI) / 3) : 0),
  takeLength: f(EV.cutPage)
}

// The builder's path gives his FOOT's height (the floor he rolls on); this sequence's cells read his MIDDLE, as the stand-in gives it: half a ball higher.
const HALF_BALL = 0.5
// The take this sequence reads: the pinball builder's path once it is built as far as the scene's last frame, the stand-in until then. Nothing else changes with it.
// HELD ON THE RAIL TO THE CUT, a trial behind a word of its own (`word`), off unless a scene's switch file sets it true. The path has him in the
// pipe (`state`) from the moment he leaves the rail's foot, a part of a frame before the cut into the pipe, so the shutter of the frame before
// the cut catches him, his arrow and his whole fire down at the pipe under the lens of the table. On: between the last whole frame before the
// cut and the cut, while the path says `state`, this sequence's cells are given the place the rail's own line carries him to at the speed he
// has on that last whole frame; his speed, his state and his fire are that frame's. The path is not changed and no other frame is.
const RAILHOLD = { word: 'railHoldsHimTo708', state: 'pipe' }
const taken = (n: number): BallAt => { const b = path.ballAt(n) as BallAt; return { ...b, z: b.z + HALF_BALL } }
const onRail = (n: number): BallAt => {
  const b = taken(n)
  if ((switches as Record<string, unknown>)[RAILHOLD.word] !== true || !has(EV.cutRide)) return b
  const cut = at(EV.cutRide)
  if (!(n > cut - 1 && n < cut) || b.st !== RAILHOLD.state) return b
  const q = taken(cut - 1)
  if (q.st === RAILHOLD.state) return b
  const t = path.timeAt(n) - path.timeAt(cut - 1)
  return { ...q, x: q.x + q.vx * t, y: q.y + q.vy * t, z: q.z + q.vz * t }
}
export const spanTake: Take = path.takeLength >= at(EV.cutPage) ? { frameOf: at, ballAt: onRail, timeAt: path.timeAt, rateAt: path.rateAt, trackAt: path.trackAt, takeLength: path.takeLength } : standInTake
