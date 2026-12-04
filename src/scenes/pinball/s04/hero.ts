// PINBALL SCENE, HE PLAYS, the hero layer: which act of the arrow on which frame. pin_s04's file. A plain function of the frame; frames by name.
// The acts are the pose builders' (kit/poses-1.ts, kit/poses-2.ts, kit/seat.ts): a Seat is a turn and a place in the glass, never a size, so nothing
// here stretches, squashes or scales him. The lens's eye is read from this sequence's own lens cell, so his face is turned to whatever lens is laid.
import type { At, Cursor } from '../contract'
import { homePose } from '../../../stage/camera'
import { BALL, FLIP_REACH, table } from '../../../table/layout'
import { ballAt, frameOf, hasFrame, steelAt, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, hqDoor } from '../kit/standin-s04'
import { seatPose, type Glass, type Seat, type V3 } from '../kit/seat'
import { facing, glassOf, held, knocked, ride, want, type Blow, type Comer } from '../kit/poses-2'
import { drawBack, drawBackMarks, pointClick } from '../kit/poses-1'
import { lens } from './lens'
import { N, lockFrom } from './table'

// The named numbers of his acting: frames, unless said.
export const H = {
  // HE CALLS HIS SHOT: from the coil's mouth his tip is on the sign You're Fired this many frames later.
  call: 6,
  // How hard each blow knocks him, 0 to 1: the sign he rams, then the three steel balls (the third stops him dead).
  ram: 0.8, blows: [0.8, 0.9, 1],
  // A slingshot's blow knocks him this hard (slingWire, the two banks, the kick back). EVERY BLOW'S ANSWER holds on the name's frame and this many
  // after it, dying (ruling T48 point 6 made exact; the pose kit's law for every blow).
  sling: 0.5, hold: 3,
  // Act 5 has this many frames from its beginning to the click where the take gives the room (pin_pose_1: 35 or more): on way C he plants in the
  // drop, the dead flipper ahead of him, and is on it to the click.
  room: 35,
  // He turns to face a steel ball this many frames after the blow before it (the first: as it leaves the doors).
  turn: 3,
  // Act 5 at the flipper: the last frames before the click in which he is held dead still (the pose sheet: 20; the kit shortens it to the room there is).
  still: 20,
  // Act 5 begins this many frames before the flipper has him: he plants while he still rolls onto it, so that the act has the room it asks for
  // (pin_pose_1: 35 frames or more from its beginning to the click).
  plant: 2,
  // He reels from the third blow this long before he rides point first again.
  reel: 5,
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
const SIGN = (): V3 => world(firedSign().c)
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
  if (n < f(N.signHit)) return done(struck(want(n, glass, eye, [{ from: f(lockFrom()), at: SIGN(), over: H.call }], { rest: rides }), [N.bank1, N.bank2], H.sling))
  // 4.3: he rams the sign and is thrown back onto the right slingshot, his point still on it.
  const rammed = struck(held(n, glass, eye, SIGN()), [N.signHit], H.ram)
  // (He is driven back at the steel ball by the right slingshot's kick, kickBack; if the take's new way names no such kick, from the blow's end.)
  const back = hasFrame(N.kickBack) ? f(N.kickBack) : f(N.signHit) + H.hold + 1
  if (n < back) return done(rammed)
  // Kicked back up at the sign: point first, then he faces each steel ball as it comes and is knocked by each (act 7); the last stops him dead
  // (way C, T69: the one, square on him).
  if (n < f(N.stop) + H.reel) {
    const comers: Comer[] = N.steelHit.map((name, i) => {
      const out = f(N.steelOut[i]!), hit = f(name), s = steelAt(i + 1, Math.max(out, n)) ?? steelAt(i + 1, hit) ?? steelAt(i + 1, hit - 1)!
      return { at: world([s.x, s.y, s.z + 0.5]), from: i === 0 ? out + H.turn : f(N.steelHit[i - 1]!) + H.turn, hit, way: wayOf(steelAt(i + 1, hit - 1)!), hard: H.blows[H.blows.length - N.steelHit.length + i], ...(i > 0 ? { round: 1 as const } : {}) }
    })
    const kicked = struck(ride(n, glass, eye, { since: back, from: rammed, or: [0, -1, 0], path }), [N.kickBack], H.sling)
    return done(facing(n, glass, eye, comers, { rest: kicked }))
  }
  // 4.4: a coal, he goes straight down the slope onto the dead flipper, point first. Act 5: he plants, points at the flipper (ahead of him in the
  // drop, then under him), is held still, and clicks at click2: THE SAVE (T68 d).
  const rolls = ride(n, glass, eye, { or: [0, -1, 0], path })
  const land = Math.max(f(N.stop) + H.reel, Math.min(hasFrame(N.flipperOn) ? f(N.flipperOn) + H.plant : f(N.click2), f(N.click2) - H.room))
  const five = pointClick({ n, land, click: f(N.click2), glass, eye, point: flipperPlace(n), rest: rolls, still: H.still })
  // 4.5: THE DECISION (T63 a). He lands pointing as he came; HQ's door lights; he ANSWERS it, his tip swinging onto the lit door; then he is drawn like an arrow on a
  // string (act 8): he leans back off his aim and the tremble grows; click3 looses him, point first (act 6).
  return done(drawBack({ n, ...drawBackMarks(f(N.doorLit)), click: f(N.click3), glass, eye, point: DOOR, from: five, after: rides }))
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
