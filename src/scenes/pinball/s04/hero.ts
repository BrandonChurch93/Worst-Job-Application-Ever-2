// PINBALL SCENE, HE PLAYS, the hero layer: which act of the arrow on which frame. pin_s04's file. A plain function of the frame; frames by name.
// The acts are the pose builders' (kit/poses-1.ts, kit/poses-2.ts, kit/seat.ts): a Seat is a turn and a place in the glass, never a size, so nothing
// here stretches, squashes or scales him. The lens's eye is read from this sequence's own lens cell, so his face is turned to whatever lens is laid.
import type { At, Cursor } from '../contract'
import { BALL, FLIP_REACH, table } from '../../../table/layout'
import { ballAt, frameOf, steelAt, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, hqDoor } from '../kit/standin-s04'
import { seatPose, type Glass, type Seat, type V3 } from '../kit/seat'
import { facing, glassOf, held, knocked, ride, want, type Comer } from '../kit/poses-2'
import { drawBack, pointClick } from '../kit/poses-1'
import { lens } from './lens'
import { N } from './table'

// The named numbers of his acting: frames, unless said.
export const H = {
  // HE CALLS HIS SHOT: from the coil's mouth his tip is on the sign You're Fired this many frames later.
  call: 6,
  // How hard each blow knocks him, 0 to 1: the sign he rams, then the three steel balls (the third stops him dead).
  ram: 0.8, blows: [0.5, 0.7, 1],
  // He turns to face a steel ball this many frames after the blow before it (the first: as it leaves the doors).
  turn: 3,
  // Act 5 at the flipper: the last frames before the click in which he is held dead still (the pose sheet: 20; the kit shortens it to the room there is).
  still: 20,
  // Act 5 begins this many frames before the flipper has him: he plants while he still rolls onto it, so that the act has the room it asks for
  // (pin_pose_1: 35 frames or more from its beginning to the click).
  plant: 16,
  // Act 8, drawn like an arrow on a string (the director, 2:16 AM: a lean back and a growing tremble, turns only): the lean in radians at its fullest.
  lean: 0.2,
  // Where the lens stands if this sequence has no lens: above the table, down the page (balls from the ball).
  eye: [0, 6, 9]
}
const world = (p: readonly number[]): V3 => [p[0]! * BALL - 960, 540 - p[1]! * BALL, p[2]! * BALL]
const RIGHT = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!
// The place under his tip at the flipper: the right Street flipper's back, a third of its length from its tip, at the angle it has on that frame.
const flipperPlace = (n: number): V3 => {
  const a = (trackAt('flipper.5', n) * Math.PI) / 180, along = FLIP_REACH * 0.66
  return world([RIGHT.pivot[0] - along * Math.cos(a), RIGHT.pivot[1] + along * Math.sin(a), F2 + 0.2])
}
const SIGN = (): V3 => world(firedSign().c)
const DOOR = world(hqDoor)
// Which way a ball was going just after a frame, in the stage's world.
const wayOf = (b: { vx: number; vy: number; vz: number }): V3 => [b.vx, -b.vy, b.vz]

// His seat on a frame, for a lens whose eye is `eye`.
export const seatAt = (n: number, eye: V3): { seat: Seat; glass: Glass } => {
  const f = frameOf, glass = glassOf(ballAt(n))
  const done = (seat: Seat): { seat: Seat; glass: Glass } => ({ seat, glass })
  // 4.1 and the coil: point first (act 6). From here on he never tumbles again unless struck.
  const rides = ride(n, glass, eye)
  if (n < f(N.coilOut)) return done(rides)
  // 4.2 from the coil's mouth: HE CALLS HIS SHOT. His tip goes to the sign You're Fired and is held on it through both banks (act 1, one mark).
  if (n < f(N.signHit)) return done(want(n, glass, eye, [{ from: f(N.coilOut), at: SIGN(), over: H.call }], { rest: rides }))
  // 4.3: he rams the sign and is thrown back onto the right slingshot, his point still on it.
  const rammed = knocked(held(n, glass, eye, SIGN()), n, [{ n: f(N.signHit), way: wayOf(ballAt(f(N.signHit) + 1)), hard: H.ram }])
  if (n < f(N.kickBack)) return done(rammed)
  // Kicked back up at the sign: point first, then he faces each steel ball as it comes and is knocked by each (act 7); the third stops him dead.
  if (n < f(N.heRolls)) {
    const comers: Comer[] = [0, 1, 2].map((i) => {
      const out = f(N.steelOut[i]!), hit = f(N.steelHit[i]!), s = steelAt(i + 1, Math.max(out, n)) ?? steelAt(i + 1, hit)!
      return { at: world([s.x, s.y, s.z + 0.5]), from: i === 0 ? out + H.turn : f(N.steelHit[i - 1]!) + H.turn, hit, way: wayOf(steelAt(i + 1, hit - 1)!), hard: H.blows[i] }
    })
    const back = ride(n, glass, eye, { since: f(N.kickBack), from: rammed, or: [0, -1, 0] })
    return done(facing(n, glass, eye, comers, { rest: back }))
  }
  // 4.4: a coal, he rolls straight down onto the dead flipper, point first, and comes last. Act 5: he plants, points at the flipper under him, is held
  // still, and clicks at click2.
  const rolls = ride(n, glass, eye, { or: [0, -1, 0] })
  const five = pointClick({ n, land: f(N.flipperOn) - H.plant, click: f(N.click2), glass, eye, point: flipperPlace(n), rest: rolls, still: H.still })
  // 4.5: THE DECISION. From the cut he turns his tip up the wire onto HQ's door (act 1's point); when the door has lit he is drawn like an arrow on a
  // string (act 8): he leans back off his aim and the tremble grows; click3 looses him, point first (act 6).
  return done(drawBack({ n, aim: f(N.cutShoulder), draw: f(N.doorLit), click: f(N.click3), glass, eye, point: DOOR, from: five, after: rides, lean: H.lean }))
}
export const cursor: Cursor = (at: At) => {
  const b = ballAt(at.n), cam = lens(at)
  const eye: V3 = cam ? [cam.eye[0], cam.eye[1], cam.eye[2]] : world([b.x + H.eye[0]!, b.y + H.eye[1]!, b.z + H.eye[2]!])
  const { seat, glass } = seatAt(at.n, eye)
  return seatPose(seat, glass)
}
