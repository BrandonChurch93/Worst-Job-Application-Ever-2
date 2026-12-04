import type { CursorPose } from '../../../cursor/body'
import { config } from '../../../config'
import { toWorld } from '../../../stage/camera'
import type { CameraPose, DrawList } from '../../../stage/types'
import { DOORS, fixedShapes, movingShapes } from '../../../table/draw'
import { APRON_Y, BALL, COS25, FLIP, FLIP_REACH, floorZ, MID, SIN25, table, TIER_Y } from '../../../table/layout'
import { Machine } from '../../../table/physics'
import { at, FPS, has, ramp } from '../clock'
import { ballAt } from './path'
import * as road from './path'
import { facing, glassOf, held, knocked, passing, pinned, pinnedJolt, ride, strain, swingBack, want, type Blow, type Comer, type Mark } from './poses-2'
import { add, aimed, len, mixSeat, mul, seatPose, sub, unit, type Glass, type Seat, type V3 } from './seat'

// A TEST STAND for the arrow's acts (pin_pose_2's): one act on a still ball of the old table, at three sizes of the ball in the frame, for a sheet of frames.
// It is no cell and no part of the scene: nothing of the scene calls it. A builder who wants a sheet calls `stand(i)` from scratch cells that are not committed.
// Its frames are its own count (0 on the catch), stand-ins for what the caller will read from the take.
// The scratch cells, each one line beside its import, laid in s01 for the draw and taken out again before any commit:
//   table.ts: export const draw: Draw = (at, out) => { for (const s of stand(at.n).list) out.push(s) }   (or rough(at.n) in all three, for the rough pass of sequence 1)
//   hero.ts:  export const cursor: Cursor = (at) => stand(at.n).cursor
//   lens.ts:  export const lens: Lens = (at) => stand(at.n).lens
// then: node tools/scene-frames.mjs --scene pinball --from 0 --to 11 --step 1 --out DIR

const px = (balls: number): number => balls * BALL
// The ball of the old table, shut, dry, at rest.
const ball = (at: V3): DrawList[number] => ({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: at[0] + 960 - BALL / 2, y: 540 - at[1] - BALL / 2, w: BALL, h: BALL, z0: at[2] - BALL / 2, z1: at[2] + BALL / 2, tone: 'glass', v: [1, 9, 0, 0, 0, 9] })
// The old table as it stands lit, with no ball of its own.
let stage: DrawList | null = null
const tableShapes = (): DrawList => (stage ??= [...fixedShapes(), ...movingShapes(new Machine(), table.inserts.map(() => true), true, [true, true, true], 0, false, config.table.pageDuskLevel)])

// The middle of a ball that lies on the floor of tier `k` at `u`, `v` balls of that tier.
const lies = (k: number, u: number, v: number, lift = 0): V3 => toWorld(px(u), px(TIER_Y[k]! + v), px(floorZ(k) + lift) + BALL / 2)
// A lens that sees the ball `share` of the frame's height tall, from down the table and above: the table's top is up the screen.
const FROM: V3 = [0.18, -0.76, 0.624]
const fovDeg = config.cameras.home.fovDeg
const lensOn = (at: V3, share: number, rise = 0): CameraPose => {
  const far = BALL / share / (2 * Math.tan((fovDeg * Math.PI) / 360))
  const to: V3 = [at[0], at[1] + rise * far, at[2]]
  return { eye: [to[0] + FROM[0] * far, to[1] + FROM[1] * far, to[2] + FROM[2] * far], target: [to[0], to[1], to[2]], up: [0, 0, 1], fov: fovDeg, focus: far, aperture: 15 }
}

export const SIZES = [1 / 10, 1 / 5, 1 / 3] as const
export interface StandFrame { list: DrawList; cursor: CursorPose; lens: CameraPose; seat: Seat; glass: Glass; label: string }

// ACT 1 ON A STILL BALL. He lies caught low on the Street; his tip rises up the table over three banks of lamps and comes to rest on HQ's gold.
const HOME = lies(2, MID - 2.2, 7.6)
const hq = table.models.find((m) => m.id === 'corporate.hq')!
export const WANT_MARKS: Mark[] = [
  { from: 0, at: lies(2, MID, 1.0), over: 24 },
  { from: 24, at: lies(1, MID, 5.5), over: 24 },
  { from: 48, at: lies(0, MID, 8.0), over: 24 },
  { from: 120, at: toWorld(px(hq.box[0] + hq.box[2] / 2), px(hq.box[1] + hq.box[3]), px(floorZ(0) + 1.2)), over: 18 }
]
// Twelve frames: the three sizes, and at each the same four moments of the act.
export const WANT_MOMENTS = [0, 30, 72, 150] as const
export function stand(i: number): StandFrame {
  const k = Math.max(0, Math.min(11, Math.floor(i)))
  const share = SIZES[Math.floor(k / 4)]!
  const n = WANT_MOMENTS[k % 4]!
  const glass: Glass = { at: HOME, v: [0, 0, 0] }
  const lens = lensOn(HOME, share, 0.12)
  // Before the catch he lies as the ball left him: tip down the table and aside.
  const rest = want(-1, glass, lens.eye as V3, [{ from: -1, at: lies(2, MID + 5, 11) }], { alive: 0 })
  const seat = want(n, glass, lens.eye as V3, WANT_MARKS, { rest })
  return { list: [...tableShapes(), ball(HOME)], cursor: seatPose(seat, glass), lens, seat, glass, label: `act 1, ball ${Math.round(share * 540)} pixels of 540, stand frame ${n}` }
}

// A ROUGH PASS OF SEQUENCE 1 on the take's own path (kit/path.ts) and the take's own names: acts 1, 2 and 3 as a sequence's hero.ts would call them.
// The lens here is a stand-in that only follows the ball; the lamps, the ring and the door's light are not drawn. The scratch cells call `rough(at.n)`.
const beach = table.models.find((m) => m.id === 'corporate.beach')!
const PLACES = {
  // The Unemployment Office plate, on the apron under the flippers.
  plate: toWorld(px(MID), px(APRON_Y + 0.9), px(floorZ(2))),
  flipper: ((f) => toWorld(px(f.pivot[0] - 1.2), px(f.pivot[1] + 0.5), px(floorZ(2)) + BALL / 2))(table.flippers.find((x) => x.tier === 2 && x.side === 'right')!),
  gold: WANT_MARKS[3]!.at,
  beach: toWorld(px(beach.box[0] + beach.box[2] / 2), px(beach.box[1] + beach.box[3] / 2), px(floorZ(0) + 0.7)),
  lobby: toWorld(px(DOORS.x + DOORS.w / 2), px(TIER_Y[0]! + DOORS.y - 0.5), px(floorZ(0) + 0.6))
} satisfies Record<string, V3>
const middle = (n: number): V3 => glassOf(ballAt(n)).at

// His seat on any frame of sequence 1.
// Act 2 at the beach: how many frames behind the true line he looks from, how near the beach must be to draw his tip at all, in balls (full under 0.375 of it), how
// many frames after `arc` the beach is last whole in the picture (ruling T38, point 1: the lens builder says this frame; 6 is what was seen in view 2 on pin_s01's head
// d36122e6) and over how many frames he comes back to his way.
export const BEACH = { lag: 1, reach: 8.8, hold: 6, over: 8 }
// The catch in the cup: how hard it rocks him, 0 to 1, and over how many frames the rocking dies.
export const CATCH = { hard: 0.85, ring: 18 }
export function seat1(n: number, eye: V3): Seat {
  const glass = glassOf(ballAt(n))
  // Shot 1.1: caught in the cup, his tip is on the plate as it lights, sweeps in one turn past the right Street flipper and up the table, and holds on the gold.
  const marks: Mark[] = [
    // (Where the plate lights on the very frame of the catch, the turn to it still takes six frames: he does not snap to it.)
    { from: at('cupCatch'), at: PLACES.plate, over: Math.max(6, at('lampPlate') - at('cupCatch')) },
    { from: at('lampPlate') + 4, at: PLACES.flipper, over: 30 },
    { from: at('lampPlate') + 12, at: PLACES.gold, over: Math.max(6, at('lampStreet') - at('lampPlate')) }
  ]
  // Before the catch he falls and rolls point first, his tip coming round with his path; from the catch on, the cup's spring bobs him up and down and his tip takes no
  // heading from that: it leaves the heading he was caught on for the plate.
  const fall = Math.min(n, at('cupCatch'))
  const looks = want(n, glass, eye, marks, { rest: ride(fall, { at: glass.at, v: glassOf(ballAt(fall)).v }, eye, { path: middle, ease: 6 }) })
  // The catch is a blow: it rocks his tip and he settles onto the plate as the spring gives under him (the rest in the cup is not one still picture).
  const caught = knocked(looks, n, [{ n: at('cupCatch'), way: glassOf(ballAt(at('cupCatch') - 1)).v, hard: CATCH.hard, turn: 1 }], { ring: CATCH.ring })
  if (n < at('launch')) return caught
  // Shot 1.2: fired up the lane point first; the Retirement beach draws his tip as he comes up beside it, his tip stays on it while he is carried round the arc past it
  // (a compass needle: his way turns, his tip does not leave the beach), and lets go as it falls behind. The lag is short and the reach long, so that his tip is on the
  // beach on the frames where the beach is in the picture with him (he is abreast of it 3 frames before `arc`), not after it has gone.
  const rides = ride(n, glass, eye, { since: at('launch'), from: caught, over: 6, path: middle })
  const passes = passing(n, glass, eye, PLACES.beach, middle, { lag: BEACH.lag, reach: px(BEACH.reach), until: at('arc') + BEACH.hold, over: BEACH.over, else: rides })
  // Shot 1.3: from the slingshot's blow his tip goes to the lobby; in the door he strains at it, harder with every turn; thrown out, his tip is still on the door.
  const strains = strain(n, glass, eye, PLACES.lobby, 0.35 + 0.65 * ramp(n, 'doorStrike', 'doorTurn3'))
  const door = mixSeat(passes, strains, ramp(n, 'sling1', 'doorStrike'))
  return knocked(door, n, [{ n: at('sling1'), way: glassOf(ballAt(at('sling1') + 1)).v, hard: 0.5 }, { n: at('doorThrow'), way: glassOf(ballAt(at('doorThrow') + 1)).v, hard: 0.6 }])
}

export function rough(n: number): StandFrame {
  const glass = glassOf(ballAt(n))
  // Near and still in the cup; further off once he is fired. The lens looks a little up the table from him.
  const share = 1 / 5 - (1 / 5 - 1 / 8) * ramp(n, 'launch', 'laneOffice')
  const lens = lensOn(glass.at, share, 0.1)
  const seat = seat1(n, lens.eye as V3)
  return { list: [...tableShapes(), ball(glass.at)], cursor: seatPose(seat, glass), lens, seat, glass, label: `sequence 1, rough, frame ${n}` }
}

// THE SAME, SEEN LOW: the door's frames of sequence 1 through a still lens low at the carpet's foot (a stand-in for the lens kit's view 3: the eye less than a ball over
// the floor, looking level at the door). It is here to prove that he is not edge on to a level lens: his flat side is turned to whatever eye the caller gives.
const LOW = { eye: toWorld(px(11.0), px(TIER_Y[0]! + 9.3), px(floorZ(0) + 0.9)), at: toWorld(px(9.5), px(TIER_Y[0]! + 5.0), px(floorZ(0) + 1.0)), fov: 50 }
export function roughLow(n: number): StandFrame {
  const glass = glassOf(ballAt(n))
  const far = len(sub(glass.at, LOW.eye))
  const lens: CameraPose = { eye: [LOW.eye[0], LOW.eye[1], LOW.eye[2]], target: [LOW.at[0], LOW.at[1], LOW.at[2]], up: [0, 0, 1], fov: LOW.fov, focus: far, aperture: 15 }
  const seat = seat1(n, LOW.eye)
  return { list: [...tableShapes(), ball(glass.at)], cursor: seatPose(seat, glass), lens, seat, glass, label: `sequence 1, the door seen low, frame ${n}` }
}

// ACT 2 AGAIN, THE SWING BACK IN THE SECOND FALL, ON THE TAKE'S PATH (shots 2.4 and 2.5; rulings T19, T33 point 5 and T35 b). Every frame is read by its name: the triple
// kick sends him down the middle, he clips the tip of the dead LEFT Office flipper (`try2Pass`), goes over the board's edge, lands on the Street and the right Street
// slingshot cracks him (`slingCrack`, the cut). The act and his path are the true ones; the lens is a stand-in for the lens kit's one view of T35.
const LEFT_OFFICE = table.flippers.find((x) => x.tier === 1 && x.side === 'left')!
const TIP2: [number, number] = [LEFT_OFFICE.pivot[0] + FLIP_REACH * COS25, LEFT_OFFICE.pivot[1] + FLIP_REACH * SIN25]
export const FLIPPER2: V3 = toWorld(px(TIP2[0]), px(TIP2[1]), px(floorZ(1) + 0.4))
const FLIPPER2_MID: V3 = toWorld(px((TIP2[0] + LEFT_OFFICE.pivot[0]) / 2), px((TIP2[1] + LEFT_OFFICE.pivot[1]) / 2), px(floorZ(1) + 0.4))
// Where the stand's lens looks from: down the table from him, to his right and above, looking back up at the flipper over him.
const BACK: V3 = [0.33, -0.67, 0.67]
export function rough2(n: number): StandFrame {
  const glass = glassOf(ballAt(n))
  // The lens goes over the edge and down with him, looking back up the table: the whole flipper stays in the frame above him and he below it (T35 b). It stands far
  // enough off that both are in the picture, never nearer than a quarter of the frame's height for him.
  const he = middle(Math.max(n, at('tripleKick') + 2))
  const gap = len(sub(FLIPPER2_MID, he)) / BALL
  const tall = Math.max(4, gap * 0.8 + 2.6)
  const far = (tall * BALL) / (2 * Math.tan((fovDeg * Math.PI) / 360))
  const to: V3 = [(he[0] + FLIPPER2_MID[0]) / 2, (he[1] + FLIPPER2_MID[1]) / 2, (he[2] + FLIPPER2_MID[2]) / 2]
  const eye: V3 = [to[0] + BACK[0] * far, to[1] + BACK[1] * far, to[2] + BACK[2] * far]
  const lens: CameraPose = { eye: [eye[0], eye[1], eye[2]], target: [to[0], to[1], to[2]], up: [0, 0, 1], fov: fovDeg, focus: far, aperture: 4 }
  // Before the kick his tip is on the way he came into it (a stand-in for the storm's pinned seat, which is the sequence builder's); from the kick his point comes
  // onto the flipper.
  const rest = ride(n, { at: glass.at, v: glassOf(ballAt(at('tripleKick') - 1)).v }, eye)
  const seat = swingBack(n, glass, eye, FLIPPER2, middle, { from: at('tripleKick'), on: at('try2Pass'), rest })
  return { list: [...tableShapes(), ball(glass.at)], cursor: seatPose(seat, glass), lens, seat, glass, label: `act 2, the swing back, frame ${n}` }
}

// PINNED UNDER THE FIREHOUSE'S DOOR, ON THE TAKE'S FRAMES (shot 3.1, the hold; ruling T41 d): from `houseSlam` to `houseKick` the leaf is on the back of his crown and
// hammers down on him on each thump (`houseThump.1`, `houseThump.2`, as many as the clock names). His place is the take's; the leaf's foot is reckoned from it: the
// leaf's plane lies 3.80 balls down the Street (the table-parts builder's measure), its foot a ball over the floor. The act is the true one; the lens is a stand-in
// (low, in front of the house), and the stand's table does not draw the leaf falling: the leaf is the table-parts kit's.
const LEAF_Y = TIER_Y[2]! + 3.8
export const leafFoot = (glass: Glass): V3 => [glass.at[0], 540 - px(LEAF_Y), px(floorZ(2)) + BALL]
// The blows after the landing: every thump the clock names, and the third blow on `houseOut` where the clock names it (ruling T51).
const THUMPS: readonly number[] = [...[1, 2, 3, 4, 5, 6].filter((i) => has(`houseThump.${i}`)).map((i) => at(`houseThump.${i}`)), ...(has('houseOut') ? [at('houseOut')] : [])]
// The way he was going when the Student Loans plate stopped him (ruling T59 f): from his place two frames before the slam to his place on it, off the take.
const INTO: V3 = sub(glassOf(ballAt(at('houseSlam'))).at, glassOf(ballAt(at('houseSlam') - 2)).at)
// `out`: the frame the take moves him again (the leave to jolt his glass ends there, ruling T64 a).
// `land`: the frame the leaf lands on his crown (ruling T70; the take names it houseLeaf); until the clock has the name it is the slam's own frame.
export const HOUSE = { from: at('houseSlam'), land: has('houseLeaf') ? at('houseLeaf') : at('houseSlam'), until: at('houseKick'), thumps: THUMPS, into: INTO, out: has('houseOut') ? at('houseOut') : at('houseKick') }
const FRONT: V3 = [0.32, -0.88, 0.34]
export function rough3(n: number): StandFrame {
  // His glass on the take's place, jolted under each of the leaf's blows (ruling T59 c). The lens stands on the take's place, so the jolt is seen.
  const taken = glassOf(ballAt(n))
  const under = n >= HOUSE.from && n < HOUSE.until
  const glass: Glass = under ? { ...taken, at: add(taken.at, pinnedJolt(n, taken, leafFoot(taken), HOUSE.thumps, { from: HOUSE.land, struck: HOUSE.from, until: HOUSE.out, into: HOUSE.into })) } : taken
  const far = BALL / (1 / 4) / (2 * Math.tan((fovDeg * Math.PI) / 360))
  const to: V3 = [taken.at[0], taken.at[1] + 0.04 * far, taken.at[2] + 0.02 * far]
  const lens: CameraPose = { eye: [to[0] + FRONT[0] * far, to[1] + FRONT[1] * far, to[2] + FRONT[2] * far], target: [to[0], to[1], to[2]], up: [0, 0, 1], fov: fovDeg, focus: far, aperture: 6 }
  const eye = lens.eye as V3
  // Before the leaf lands he comes in point first; after the kick he is point first again (stand-ins for sequence 2's and sequence 3's own acts there).
  const rides = ride(n, glass, eye, { path: middle })
  // As the sequence's cell calls it: his point comes round from the seat he had the frame before the slam (point first along his way) under the first blow.
  const before = ride(HOUSE.from - 1, glassOf(ballAt(HOUSE.from - 1)), eye, { path: middle })
  const seat = !under ? rides : pinned(n, glass, eye, leafFoot(taken), HOUSE.thumps, { from: HOUSE.land, struck: HOUSE.from, until: HOUSE.until, into: HOUSE.into, before, over: 5 })
  return { list: [...tableShapes(), ball(glass.at)], cursor: seatPose(seat, glass), lens, seat, glass, label: `pinned under the firehouse's door, frame ${n}` }
}

// ACTS 6 AND 7 ON A STAND-IN PATH (the take has no lawful path past sequence 2 yet): kicked back up the Street he rides point first; the steel balls come at him in
// one file from the firehouse; each but the last glances off him, the last stops him. THE FRAMES ARE THE ONE CLOCK'S, read by name (`kickBack`, `steelHit.1` to `steelHit.3`); where the clock has no
// such name yet the stand counts its own. Everything here but the acts is a stand-in: his path, the steel balls' paths, the blows, the lens.
const P2 = (u: number, v: number): [number, number] => [u, TIER_Y[2]! + v]
const named = (name: string, or: number): number => (has(name) ? at(name) : or)
// The steel balls' blows: as many as the clock names (three while it names steelHit.1 to steelHit.3; ONE, steelHit, once span 4 runs by way C, ruling T81: one
// steel ball, which stops him). Where the clock names none the stand counts three of its own.
const CLOCKED: readonly number[] = has('steelHit') ? [at('steelHit')] : [1, 2, 3].filter((i) => has(`steelHit.${i}`)).map((i) => at(`steelHit.${i}`))
const HITS: readonly number[] = CLOCKED.length ? CLOCKED : [739, 749, 759]
const LAST = HITS.length - 1
const KICK = named('kickBack', HITS[0]! - 12)
// The frames worth drawing: from 8 frames before the kick back to 14 after the third blow.
// THE TAKE'S OWN ROAD, where it has one (span 4 by way C, rulings T81 and T87): he rams the sign You're Fired on `signHit`, the firehouse's doors bang and the ONE
// steel ball leaves on `steelOut`, the right slingshot kicks him back at it on `kickBack`, it stops him dead on `steelHit` and is home on `steelHome`. The steel
// ball's place is the path's own (`steelAt` of ./path, asked for only where that file has it, so the stand stands on a base that has not).
const pathSteel = (road as unknown as { steelAt?: (id: string, n: number) => { x: number; y: number; vx: number; vy: number } | null }).steelAt
export const ROAD = pathSteel !== undefined && ['signHit', 'steelOut', 'kickBack', 'steelHit', 'steelHome'].every((x) => has(x))
  ? { sign: at('signHit'), doors: has('houseDoors') ? at('houseDoors') : at('steelOut'), out: at('steelOut'), kick: at('kickBack'), hit: at('steelHit'), home: at('steelHome') }
  : null
// THE GLANCING BLOW (ruling T98; its point c gives up the stand after the steel blow): where the take does not stop him on `steelHit` but knocks him on down the
// page, to land on a flipper on `flipperOn`, the blow throws his point (its own frame and the three after) and then HIS POINT LEADS HIS FALL and finds the flipper:
// he does not watch the steel ball home, and he makes no turn that is not under a blow. Read off the take itself: is he still moving two frames after the blow.
// `land`: the frame he lands (the name `flipperOn` where the clock has it after the blow; else the steel ball's own home). On a take that stops him dead: null.
export const GLANCE: { land: number } | null = ROAD && len(glassOf(ballAt(ROAD.hit + 2)).v) > 1 ? { land: has('flipperOn') && at('flipperOn') > ROAD.hit ? at('flipperOn') : ROAD.home } : null
// The glancing blow's numbers: the frames over which he lets the steel ball go (inside the blow's four), the frames its throw rings on after them, and over how
// many frames before he lands his point comes from his way onto the flipper under him.
export const FALL = { back: 4, ring: 5, find: 8 }
// THE CALLED SHOT (ruling T91 A point 4, as pin_s04 states it from the director, which stands over T87 i: "His point leads his flight on the two legs up and locks
// on the sign from bank.2"): where the take has click1 a short flight before the sign (under a second: the slingshot's kick and the banks, no more), the stand begins
// at click1; he rides point first, each bank knocks his point off (the law for every blow) and from bank.2 it locks on the sign. On a take whose click1 is
// further back (the wire ride, cut by T87) the stand has no such flight and begins at the sign with his point on it.
export const AIM: number | null = ROAD && has('click1') && at('click1') < ROAD.sign && ROAD.sign - at('click1') < FPS ? at('click1') : null
// The banks on that flight, in order, and the frame his point locks on the sign: the last bank (the take's bank.2); with no bank named, click1.
const BANKS: readonly number[] = AIM === null ? [] : ['bank.1', 'bank.2'].filter((x) => has(x) && at(x) > AIM! && at(x) < ROAD!.sign).map((x) => at(x))
export const CALLED: readonly number[] = BANKS
export const LOCK: number | null = AIM === null ? null : BANKS.length ? BANKS[BANKS.length - 1]! : AIM
// How hard a bank knocks him and over how many frames his point comes onto the sign from the lock (pin_s04's numbers, so that the stand is his cell's act).
export const CALL = { sling: 0.5, over: 6 }
// The frames worth drawing: from 8 frames before the kick back to 14 after the last blow; on the take's own road from 4 before the sign (from click1, where
// it has the called shot) to 20 after the steel ball is home, or, under the glancing blow, to two frames after he lands on the flipper (the flip is not this act).
export const STEEL = ROAD ? { from: AIM ?? ROAD.sign - 4, until: GLANCE ? GLANCE.land + 2 : ROAD.home + 20, kick: ROAD.kick, hits: [ROAD.hit] as readonly number[] } : { from: KICK - 8, until: HITS[LAST]! + 14, kick: KICK, hits: HITS }
const LEGS: { n: number; p: [number, number]; v: [number, number] }[] = (() => {
  const legs = [{ n: HITS[0]! - 50, p: P2(14.6, 1.6), v: [-0.085, 0.095] as [number, number] }]
  const kicks: [number, number][] = [[0.045, 0.01], [0.02, -0.04], [0, 0]]
  HITS.forEach((h, i) => {
    const l = legs[legs.length - 1]!
    const p: [number, number] = [l.p[0] + l.v[0] * (h - l.n), l.p[1] + l.v[1] * (h - l.n)]
    legs.push({ n: h, p, v: i === LAST ? [0, 0] : [l.v[0] + kicks[i]![0], l.v[1] + kicks[i]![1]] })
  })
  return legs
})()
const heAt = (n: number): Glass => {
  let l = LEGS[0]!
  for (const x of LEGS) if (n >= x.n) l = x
  const at = toWorld(px(l.p[0] + l.v[0] * (n - l.n)), px(l.p[1] + l.v[1] * (n - l.n)), px(floorZ(2)) + BALL / 2)
  return { at, v: [px(l.v[0]), -px(l.v[1]), 0] }
}
// A steel ball: straight at the place he will be on its blow, touching him there, then off to the side with what speed it keeps.
const STEEL_FROM = P2(5.0, 4.2)
const steelAt = (i: number, n: number): { at: V3; way: V3 } => {
  const hit = HITS[i]!
  const he = heAt(hit).at
  const from = toWorld(px(STEEL_FROM[0]), px(STEEL_FROM[1]), px(floorZ(2)) + BALL / 2)
  const d: V3 = [he[0] - from[0], he[1] - from[1], 0]
  const l = Math.hypot(d[0], d[1])
  const way: V3 = [d[0] / l, d[1] / l, 0]
  const touch: V3 = [he[0] - way[0] * BALL, he[1] - way[1] * BALL, he[2]]
  const speed = 20
  if (n <= hit) return { at: [touch[0] - way[0] * speed * (hit - n), touch[1] - way[1] * speed * (hit - n), touch[2]], way }
  // After the blow it glances off: the first to his left, the second to his right, the third rolls on past him.
  const side = i === 1 ? -1 : 1
  const off: V3 = i === LAST ? [way[0] * -0.2 + way[1] * 0.98, way[1] * -0.2 - way[0] * 0.98, 0] : [way[0] * -0.3 - side * way[1] * 0.95, way[1] * -0.3 + side * way[0] * 0.95, 0]
  const keep = i === LAST ? 22 : 20
  const now = heAt(n).at
  return { at: [now[0] - way[0] * BALL + off[0] * keep * (n - hit), now[1] - way[1] * BALL + off[1] * keep * (n - hit), touch[2]], way }
}
const steelBall = (i: number, at: V3): DrawList[number] => ({ id: `ball.steel.${i + 1}`, part: 'table-hardware', kind: 'ball', x: at[0] + 960 - BALL / 2, y: 540 - at[1] - BALL / 2, w: BALL, h: BALL, z0: at[2] - BALL / 2, z1: at[2] + BALL / 2, tone: 'metal' })

// The steel ball on the take's road: its middle and its speed in the stage's world; before it is out it waits in the mouth, after it is home it lies there.
const steelOn = (n: number): { at: V3; v: V3; out: boolean } => {
  const R = ROAD!
  let b = pathSteel!('steel', n)
  const out = b !== null
  for (let i = 0; i < 4 && !b; i++) b = pathSteel!('steel', n < R.hit ? R.out + i : R.home - i)
  if (!b) return { at: [0, 0, 0], v: [1, 0, 0], out: false }
  return { at: toWorld(px(b.x), px(b.y), px(floorZ(2)) + BALL / 2), v: [b.vx, -b.vy, 0], out }
}
// Acts 6 and 7 on the take's road. The lens is a stand-in and stands still, so that he is seen flying, struck and stopped.
function road4(n: number): StandFrame {
  const R = ROAD!
  const glass = glassOf(ballAt(n))
  const stop = glassOf(ballAt(R.hit)).at
  // Under the glancing blow the still lens stands between the blow and the flipper he lands on, a little further off, so that the whole fall is in the picture.
  const fell = GLANCE ? glassOf(ballAt(GLANCE.land)).at : stop
  const lens = GLANCE
    ? { ...lensOn([(stop[0] + fell[0]) / 2 - 0.8 * BALL, (stop[1] + fell[1]) / 2, stop[2]], 1 / 6, 0.02), aperture: 6 }
    : { ...lensOn([stop[0] - 1.6 * BALL, stop[1] - 0.2 * BALL, stop[2]], 1 / 5, 0.04), aperture: 6 }
  const eye = lens.eye as V3
  // Act 6 with the aim click1 bought (ruling T87 i): his point is on the sign You're Fired until he rams it; the sign's blow knocks him, and his tip stays on
  // what he rammed as he is thrown back from it. The sign's place here is where he touches it (a stand-in for the table's own).
  const sign = add(glassOf(ballAt(R.sign)).at, mul(unit(glassOf(ballAt(R.sign - 1)).v, [-1, 0, 0]), BALL / 2))
  // On the legs up he rides point first, his heading the way he has gone, so a bank brings his point round over a few frames; each bank knocks it off on its own
  // frame and the three after; from the lock his point comes onto the sign and stays there.
  const leads = (): Seat => knocked(want(n, glass, eye, [{ from: LOCK!, at: sign, over: CALL.over }], { rest: ride(n, glass, eye, { path: middle }) }), n, BANKS.map((b): Blow => ({ n: b, way: glassOf(ballAt(b + 1)).v, hard: CALL.sling })), { hold: 3 })
  const came = AIM === null ? held(n, glass, eye, sign) : leads()
  const struck = knocked(came, n, [{ n: R.sign, way: glassOf(ballAt(R.sign)).v, hard: 0.8, turn: 1 }], { hold: 3, ring: 5, swing: 1.6 })
  // Act 7: the doors bang; two frames on his tip goes to the steel ball and stays on it as it comes after him and as the slingshot throws him back at it. Its blow
  // (the law for every blow: the name's frame and the three after, dying) throws his tip off. Where the take stops him dead he comes back onto where it came
  // from and watches it home, then comes round point first down the Street as he begins to roll; where it knocks him on (T98) see GLANCE.
  const steel = steelOn(n)
  const way = unit(steelOn(R.hit - 1).v, [1, 0, 0])
  let seat: Seat
  if (GLANCE) {
    // The glancing blow (ruling T98): thrown by it on its frame and the three after, he lets the steel ball go inside those four; then his point leads his fall
    // down the page (his heading does not look back past the blow), and over his last frames in the air it comes onto the flipper under him and is on it as he lands.
    const land = GLANCE.land
    const flipper = add(glassOf(ballAt(land)).at, mul(unit(glassOf(ballAt(land - 1)).v, [0, -1, 0]), BALL / 2))
    const falls = ride(n, glass, eye, { since: R.hit, path: middle, or: [0, -1, 0] })
    const finds = want(n, glass, eye, [{ from: land - FALL.find, at: flipper, over: FALL.find }], { rest: falls, alive: 0 })
    seat = facing(n, glass, eye, [{ at: steel.at, from: R.doors + 2, over: 5, hit: R.hit, way, hard: 1 }], { rest: n < R.hit ? struck : finds, back: FALL.back, hold: 3, ring: FALL.ring })
  } else {
    const from = aimed(glass, eye, sub(glass.at, mul(way, BALL)))
    const rest = n < R.hit ? struck : ride(n, glass, eye, { since: R.home, from, over: 10, path: middle, or: [0, -1, 0] })
    seat = facing(n, glass, eye, [{ at: steel.at, from: R.doors + 2, over: 5, hit: R.hit, way, hard: 1 }], { rest, hold: 3, ring: 9 })
  }
  return { list: [...tableShapes(), ball(glass.at), ...(steel.out ? [steelBall(0, steel.at)] : [])], cursor: seatPose(seat, glass), lens, seat, glass, label: `acts 6 and 7 on the take's road, frame ${n}` }
}

export function rough4(n: number): StandFrame {
  if (ROAD) return road4(n)
  const glass = heAt(n)
  // Near: his ball a quarter of the frame's height, the lens a little up the table from him so that the comers are seen coming.
  const lens = { ...lensOn(glass.at, 1 / 4, 0.06), aperture: 6 }
  const eye = lens.eye as V3
  // Act 6: before the kick back his tip is still on what he pointed at (the sign); from the kick he comes round and rides point first.
  const before = held(n, glass, eye, toWorld(px(MID + 4), px(TIER_Y[2]! + 1), px(floorZ(2))))
  const rides = ride(n, glass, eye, { since: KICK, from: before, or: heAt(HITS[LAST]! - 1).v })
  // Act 7: he turns to the first steel ball 9 frames before its blow, and to each of the others the frame after the blow before it; he is knocked by each; the third
  // stops him dead and hits hardest.
  const comers: Comer[] = HITS.map((hit, i) => ({ ...steelAt(i, n), from: i === 0 ? hit - 9 : HITS[i - 1]! + 1, over: 6, hit, hard: i === LAST ? 1 : 0.75 }))
  const seat = facing(n, glass, eye, comers, { rest: rides })
  return { list: [...tableShapes(), ball(glass.at), ...HITS.map((_, i) => steelBall(i, steelAt(i, n).at))], cursor: seatPose(seat, glass), lens, seat, glass, label: `acts 6 and 7, frame ${n}` }
}
