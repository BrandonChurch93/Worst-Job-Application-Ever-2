// SCRATCH, UNREAD (order 715, December 4), imported by nothing, laid by nobody. It would replace src/scenes/pinball/s04/hero.ts (pin_s04's file, as in the base 6ce7219d), md5 2e1e0d9051987e86c78ca72f0f0f5877. pin_pose_2's trial call of acts 6 and 7 (lead 6, faced 7, build 2, rings 14, hunt 7, beat 8, wide 0.14, before 2); it needs poses-2.a67.scratch.ts as kit/poses-2.ts and poses-1.a67.scratch.ts as kit/poses-1.ts. Below this one line the file is byte for byte the scratch file of md5 fcce57f19dbd44e06170fb9bd46bc450.
// PINBALL SCENE, HE PLAYS, the hero layer: which act of the arrow on which frame. pin_s04's file. A plain function of the frame; frames by name.
// The acts are the pose builders' (kit/poses-1.ts, kit/poses-2.ts, kit/seat.ts): a Seat is a turn and a place in the glass, never a size, so nothing
// here stretches, squashes or scales him. The lens's eye is read from this sequence's own lens cell, so his face is turned to whatever lens is laid.
import type { At, Cursor } from '../contract'
import { homePose } from '../../../stage/camera'
import { BALL, FLIP_REACH, table } from '../../../table/layout'
import { ballAt, frameOf, hasFrame, steelAt, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, hqDoor } from '../kit/standin-s04'
import { aimed, seatPose, type Glass, type Seat, type V3 } from '../kit/seat'
import { facing, glassOf, held, hunting, knocked, ride, want, type Blow, type Comer } from '../kit/poses-2'
import { JAB, drawBack, pointClick } from '../kit/poses-1'
import { lens } from './lens'
import { N, lockFrom } from './table'

// The named numbers of his acting: frames, unless said.
export const H = {
  // HE CALLS HIS SHOT: from the coil's mouth his tip is on the sign You're Fired this many frames later.
  call: 6,
  // How hard the sign he rams knocks him, 0 to 1 (the steel ball's blow, square on him, is 1: it stops him dead).
  ram: 0.8,
  // A slingshot's blow knocks him this hard (slingWire, the two banks, the kick back). EVERY BLOW'S ANSWER holds on the name's frame and this many
  // after it, dying (ruling T48 point 6 made exact; the pose kit's law for every blow).
  sling: 0.5, hold: 3,
  // Act 5 has this many frames from its beginning to the click where the take gives the room (pin_pose_1: 35 or more): on way C he plants in the
  // drop, the dead flipper ahead of him, and is on it to the click.
  room: 35,
  // His point goes to the steel ball this many frames after the doors' bang and is on it this many later; he comes round point first over this
  // many frames from steelHome; the steel ball is home this long after its blow if the take does not name it (the pose kit's call sheet 4).
  turn: 2, onIt: 5, round: 10, home: 13,
  // ACTS 6 AND 7 AFTER PASS 6 (T116 a, T117 D 2; pin_pose_2's call). Rammed back off the sign he comes round over `lead` frames and his point LEADS
  // HIS WAY; he turns to the steel ball that comes after him so late that he is on it `faced` frames before its blow (the turn takes `onIt`). The steel ball's blow is a BUILT throw: fullest
  // `build` frames after its own (the film's next picture), once past his line, still `rings` frames after the hold. In the fall he HUNTS, `wide`
  // radians to each side, one look to both sides in `beat` frames, from `hunt` frames after the blow; then his point comes round and is ON THE FLIPPER
  // `before` frames before flipperOn and holds there through the click to catchHeld.
  lead: 6, faced: 7, build: 2, rings: 14, hunt: 7, beat: 8, wide: 0.14, before: 2,
  // Act 5 at the flipper: the last frames before the click in which he is held dead still (the pose sheet: 20; the kit shortens it to the room there is).
  still: 20,
  // Act 5 begins this many frames before the flipper has him: he plants while he still rolls onto it, so that the act has the room it asks for
  // (pin_pose_1: 35 frames or more from its beginning to the click).
  plant: 2, told: 8,
  // Knocked on by the steel ball (T98 c), his point comes off his fall and finds the flipper over this many frames before `told`, with no plant
  // (pin_pose_2's call: the same number as his stand's FALL.find).
  find: 8,
  // He begins to turn onto HQ's door this many frames after it lights (T63 a: he answers the light).
  sees: 1,
  // The flipper's top lies this high over the floor, in balls.
  top: 0.46
  // Act 8's lean is the pose kit's own number (pin_pose_1, T31 b point 3): none is handed in here.
}
const world = (p: readonly number[]): V3 => [p[0]! * BALL - 960, 540 - p[1]! * BALL, p[2]! * BALL]
const RIGHT = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!
// The place under his tip at the flipper: the right Street flipper's back, a third of its length from its tip, at the angle it has on that frame.
// The place he points at on the flipper (act 5): on its top, on its middle line, straight across from his glass on that frame, so that his point is
// held still while he rolls along it and the draw-off before the click reads (pin_pose_1, 3:32 AM).
const flipperPlace = (n: number): V3 => {
  const a = (trackAt('flipper.5', n) * Math.PI) / 180, ux = -Math.cos(a), uy = Math.sin(a), b = ballAt(n)
  // (never off its ends: while he is still coming down the slope at it, the place is the nearest of the flipper's own top)
  const along = Math.min(FLIP_REACH, Math.max(0, (b.x - RIGHT.pivot[0]) * ux + (b.y - RIGHT.pivot[1]) * uy))
  return world([RIGHT.pivot[0] + ux * along, RIGHT.pivot[1] + uy * along, F2 + H.top])
}
// WHERE HIS POINT IS IN THE CALLED SHOT (T105 N6, pin_pose_2's call): on the HOUSE along his way, the place on the firehouse's wall he strikes on
// signHit, read off the take (half a ball before his middle along the way he comes in). The pointer's ring, the flash and the fire stay on the sign.
const RAM = (): V3 => { const s = frameOf(N.signHit), g = glassOf(ballAt(s)), w = glassOf(ballAt(s - 1)).v, l = Math.hypot(...w) || 1; return [g.at[0] + (w[0] / l) * (BALL / 2), g.at[1] + (w[1] / l) * (BALL / 2), g.at[2] + (w[2] / l) * (BALL / 2)] }
const DOOR = world(hqDoor)
// Which way a ball was going just after a frame, in the stage's world.
const wayOf = (b: { vx: number; vy: number; vz: number }): V3 => [b.vx, -b.vy, b.vz]
// The ball's middle on a frame, in the stage's world: with it a blow that turns the ball in one frame brings his tip round over a few frames.
const path = (n: number): V3 => { const b = ballAt(n); return world([b.x, b.y, b.z + 0.5]) }

// His seat on a frame, for a lens whose eye is `eye`.
export const seatAt = (n: number, eye: V3): { seat: Seat; glass: Glass } => {
  const f = frameOf, glass = glassOf(ballAt(n))
  const done = (seat: Seat): { seat: Seat; glass: Glass } => ({ seat, glass })
  // A blow of the table on him, by its name: he is thrown the way he leaves it, and his answer holds on the name's frame and the three after (T48).
  const struck = (seat: Seat, names: readonly string[], hard: number): Seat => knocked(seat, n, names.filter(hasFrame).map((x): Blow => ({ n: f(x), way: wayOf(ballAt(f(x) + 1)), hard })), { hold: H.hold })
  // 4.1 and the coil: point first (act 6). From here on he never tumbles again unless struck. The left slingshot's blow onto the wire (slingWire).
  // (T87 cuts the wire and the coil: when the take names no coil, nothing of this is played.)
  const rides = ride(n, glass, eye, { path })
  if (hasFrame(N.coilOut) && n < f(N.coilOut)) return done(struck(rides, [N.slingWire], H.sling))
  // HE CALLS HIS SHOT (T91 A 4): his point leads his flight on the legs up the Street and locks on the sign You're Fired from bank.2 (act 1, one
  // mark); each bank knocks it off and he brings it back.
  if (n < f(N.signHit)) return done(struck(want(n, glass, eye, [{ from: f(lockFrom()), at: RAM(), over: H.call }], { rest: rides }), [N.bank1, N.bank2], H.sling))
  // ACTS 6 AND 7 ON THE TAKE'S OWN ROAD (the pose kit's call: pin_pose_2's call sheet 4). He rams the sign: signHit throws his point off and it stays
  // on what he rammed as he is thrown back. From the doors' bang + `turn` his point goes to the ONE steel ball and stays on it as it comes after him
  // and through the kick back (no knock there: the slingshot's flash tells the kick). steelHit, square on him, throws his point off (the law of every
  // blow: the name's frame and the three after, dying); he comes back onto where the blow came from and WATCHES IT HOME; from steelHome he comes
  // round, point first down the Street as he begins to roll (a coal, T81).
  const hit = f(N.stop), k = N.steelHit.length, out0 = f(N.steelOut[k - 1]!)
  const doors = hasFrame(N.houseDoors) ? f(N.houseDoors) : out0, home = hasFrame(N.steelHome) ? f(N.steelHome) : hit + H.home
  const glance = Math.hypot(...glassOf(ballAt(hit + 2)).v) > 1
  // (Thrown back, he comes round from the WAY HE RAMMED IN, a way and not a place: the place itself goes by him as he is thrown back past it.)
  const into = glassOf(ballAt(f(N.signHit) - 1)).v, far = Math.hypot(...into) || 1
  const ramWay = aimed(glass, eye, [glass.at[0] + (into[0] / far) * BALL, glass.at[1] + (into[1] / far) * BALL, glass.at[2] + (into[2] / far) * BALL])
  const rammed = knocked(ride(n, glass, eye, { since: f(N.signHit), from: glance ? ramWay : held(n, glass, eye, RAM()), over: H.lead, path, soft: true }), n, [{ n: f(N.signHit), way: glassOf(ballAt(f(N.signHit))).v, hard: H.ram, turn: 1 }], { hold: H.hold, ring: 5, swing: 1.6 })
  // The steel ball's place: while it is not on the table, where it left the doors (before) and where it went home (after).
  const s = steelAt(k, n) ?? (n < hit ? steelAt(k, out0) ?? steelAt(k, out0 + 1) : steelAt(k, home - 1) ?? steelAt(k, hit)) ?? steelAt(k, hit - 1)!
  const b = steelAt(k, hit - 1)!, long = Math.hypot(b.vx, b.vy) || 1, way: V3 = [b.vx / long, -b.vy / long, 0]
  const from = aimed(glass, eye, [glass.at[0] - way[0] * BALL, glass.at[1] - way[1] * BALL, glass.at[2] - way[2] * BALL])
  // THE GLANCING BLOW (T98 c, pin_pose_2's call): where the take knocks him on down the page (he still moves two frames after the blow) the blow
  // throws his point on its frame and the three after, he lets the steel ball go inside those four, and then HIS POINT LEADS HIS FALL to the flipper:
  // no watching it home, no turn that is not under a blow. Read off the take itself; on a take that stops him dead the watch home plays as before.
  const rest = n < hit ? rammed : glance ? ride(n, glass, eye, { since: hit, path, or: [0, -1, 0] }) : ride(n, glass, eye, { since: home, from, over: H.round, path, or: [0, -1, 0] })
  const comers: Comer[] = [{ at: world([s.x, s.y, s.z + 0.5]), from: glance ? Math.max(doors + H.turn, hit - H.faced - H.onIt) : doors + H.turn, over: H.onIt, hit, way, hard: 1, ...(glance ? { build: H.build, round: -1 as const } : {}) }]
  const rolls = facing(n, glass, eye, comers, { rest, ...(glance ? { back: 4 } : {}), hold: H.hold, ring: glance ? H.rings : 9 })
  // 4.4, act 5: in the drop he plants, points at the dead flipper (ahead of him, then under him), is held still, and clicks at click2: THE SAVE
  // (T68 d). He has come round before he plants.
  // (However short the take makes the drop, his point is on the flipper `told` frames before the click: T67 b asks six.)
  const land = Math.min(f(N.click2) - H.told, Math.max(home + H.round, Math.min(hasFrame(N.flipperOn) ? f(N.flipperOn) + H.plant : f(N.click2), f(N.click2) - H.room)))
  // (the glance: the frame his point is on the flipper, `before` flipperOn where the take names it)
  const onIt = hasFrame(N.flipperOn) ? f(N.flipperOn) - H.before : f(N.click2) - H.told
  const five = glance
    ? hunting(pointClick({ n, land: onIt - H.find, click: f(N.click2), glass, eye, point: flipperPlace(n), rest: rolls, still: f(N.click2) - JAB - onIt, plant: false, lift: 0 }), n, { from: hit + H.hunt, until: hit + H.hunt + H.beat, wide: H.wide, beat: H.beat })
    : pointClick({ n, land, click: f(N.click2), glass, eye, point: flipperPlace(n), rest: rolls, still: H.still })
  // 4.5: THE DECISION (T63 a). He lands pointing as he came; HQ's door lights; he ANSWERS it, his tip swinging onto the lit door; then he is drawn like an arrow on a
  // string (act 8): he leans back off his aim and the tremble grows; click3 looses him, point first (act 6).
  // (The marks are the take's names, T89: he begins to turn `sees` frames after the door lights and is on it by windUp, where the wind-up begins.)
  const answer = { aim: f(N.doorLit) + H.sees, turn: Math.max(1, f(N.windUp) - f(N.doorLit) - H.sees), draw: f(N.windUp) }
  return done(drawBack({ n, ...answer, click: f(N.click3), glass, eye, point: DOOR, from: five, after: rides }))
}
// The eye handed to the acts is the eye of the lens that draws the frame, on every frame (ruling T28, point 4 b): this sequence's lens cell, and where
// that cell gives nothing, the standing lens the scene then draws with. No other eye is made up here. A frame on which the cell gives nothing is a fault:
// `noLens` names them.
export const eyeAt = (at: At): V3 => { const e = (lens(at) ?? homePose(0)).eye; return [e[0], e[1], e[2]] }
export const noLens = (first: number, until: number): number[] => { const out: number[] = []; for (let n = first; n < until; n++) if (!lens({ n } as At)) out.push(n); return out }
export const cursor: Cursor = (at: At) => {
  const { seat, glass } = seatAt(at.n, eyeAt(at))
  return seatPose(seat, glass)
}
