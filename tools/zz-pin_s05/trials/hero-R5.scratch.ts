// scratch, unread: would replace src/scenes/pinball/s05/hero.ts (md5 5e90e4d2fd984dab9075e97a4f76c314); under this line the trial byte for byte
// PINBALL SCENE, THE COMET, the hero layer: the arrow sealed in his ball, and which act of the pose kit he does on which frame. A plain function of the frame.
// The acts are the pose builders' (kit/poses-2.ts, kit/seat.ts): a seat is a turn and a place in the glass, never a size, so nothing here stretches, squashes
// or scales him. The eye handed to every act is the eye of the lens that draws the frame (this sequence's own lens cell), on every frame, never another.
import { AXIS } from '../../../cursor/model/shape'
import { has } from '../clock'
import type { Cursor } from '../contract'
import { drawBack } from '../kit/poses-1'
import { SHOW, glassOf, held, knocked, ride } from '../kit/poses-2'
import { add, cross, mixSeat, mul, seatPose, smooth, sub, turned, unit, type V3 } from '../kit/seat'
import { hero } from '../kit/s05-hero'
import { EV, type P3 } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'
import { hqDoor } from '../kit/standin-s04'
import { lens } from './lens'

// The ball's middle over its foot, balls.
const HALF = 0.5
// Named numbers of his acting.
export const H = {
  // THE BORDER WITH SEQUENCE 4 (the director's T121 L 2, T91 C 27 (2)): sequence 4 leaves him loosed on the last click's own aim, HQ's door (the
  // pose kit's act 8). He keeps that aim on this span's first frames and comes round to his heading as the act does: `loose` is the act's own
  // count of frames from the click to where he is wholly on what follows. Without it his point turned over in one frame at the border.
  loose: 9,
  // How hard the revolving door's blow knocks him, 0 to 1: he is not thrown off his line, the door gives.
  blow: 0.35,
  // The frames over which that blow rings in him: the frames the door resists him.
  ring: 4,
  // THE JOIN WITH THURSDAY'S FILM (the director's rulings T91 C 7 i and C 14, way B, 6:56 AM MT Dec 4): Thursday's first frame after the scene has his
  // point at `turn` radians as the old film's own view turns him (MEASURED by pin_take_5 from the old film's pose) and spins him `spin` radians a frame
  // with the clock, seen from the lens. The scene's last `run` frames lie on that same spin, carried back from Thursday's frame, so his angle and his
  // spin both run through the cut; over the `over` frames before them he comes round to it from his heading, with the pipe's bend, never in one frame.
  // A turn only: nothing of him is stretched, squashed or scaled.
  join: { turn: 2.3, spin: 0.53 / 2, run: 2, over: 5 },
  // THE WAY DOWN (ruling T121 B 3): from the roof he comes at the lens, and point first he would be seen end on, his thick dark side to it. As he
  // falls from the roof to the landing he opens to the lens until this share of his length is seen, his white face whole, his point down the
  // picture to the drain; he keeps it to the cut into the pipe. A turn only.
  open: 0.95,
  // HIS TURN DOWN AT THE ROOF HAS A CAUSE THAT IS SEEN (rulings T121 B 2, T121 N 1): he climbs point up, strikes the roof's underside with his
  // crown (the last frame he still rises, told from the take) and falls point down. From that blow to his landing his point goes round in the
  // picture's own plane, from up, by the picture's right, to down, at one even rate (slow enough that he is not blurred by his own turn); over
  // the last one part in `edge` of it he comes into his heading. A turn only.
  over: { edge: 3 }
}
// A place of the table (balls) in the stage's world, as the pose kit lays the ball's middle there.
const world = (p: P3): V3 => glassOf({ x: p[0], y: p[1], z: p[2] - HALF, vx: 0, vy: 0, vz: 0 }).at
const glass0 = (n: number): P3 => {
  const b = spanTake.ballAt(n)
  return [b.x, b.y, b.z]
}
// The ball as this sequence's take gives it (its z is the ball's middle; the pose kit's glass is told its foot).
const glassAt = (n: number) => {
  const b = spanTake.ballAt(n)
  return glassOf({ ...b, z: b.z - HALF })
}

// The way his own point points in the body's own space, as the old film's view counts his turn from (the pose kit's own figure).
const POINTS = Math.atan2(AXIS[1], -AXIS[0])
// A way in the picture's own plane, `a` radians round from the picture's right against the clock, in the stage's world: from the lens that draws the frame.
const inPicture = (at: Parameters<Cursor>[0], a: number): V3 => {
  const l = lens(at)!
  const fwd = unit(sub(l.target as V3, l.eye as V3))
  const right = unit(cross(fwd, (l.up ?? [0, 1, 0]) as V3))
  const up = cross(right, fwd)
  return add(mul(right, Math.cos(a)), mul(up, Math.sin(a)))
}

export const cursor: Cursor = (at) => {
  const n = at.n
  const h = hero(n, spanTake)
  if (!h.seen || h.today) return null
  const glass = glassAt(n)
  // No made-up eye (the director's ruling of 2:40 AM MT Dec 4): a frame the lens does not give shows no arrow, as a fault to be seen.
  const eye = lens(at)?.eye as V3 | undefined
  if (!eye) return null
  // Act 6, point first along his heading: on the wire, into the door, and in the pipe, where his heading brings his tip down at the mouth.
  // Over the cut into the pipe (the one leap of the span) his way is carried back from where he is along his own speed, so that his point lies along
  // the pipe from the cut's first frame and does not turn with no cause (rulings T66 k, T79 d).
  const cut = spanTake.frameOf(EV.cutRide)
  const back = (m: number) => {
    const b = spanTake.ballAt(cut)
    const t = spanTake.timeAt(cut) - spanTake.timeAt(m)
    return glassOf({ ...b, x: b.x - b.vx * t, y: b.y - b.vy * t, z: b.z - b.vz * t - HALF })
  }
  const roof = spanTake.frameOf(EV.roof), land = spanTake.frameOf(EV.winLand)
  const open = n >= cut || land <= roof ? 0 : smooth(Math.max(0, Math.min(1, (n - roof) / (land - roof))))
  const rode = ride(n, glass, eye, { path: (m) => (n >= cut && m < cut ? back(m) : glassAt(m)).at, show: SHOW + (H.open - SHOW) * open })
  // In the pipe's bend he comes round to the turn Thursday's film takes him over with: a way in the picture's own plane, told from the lens of this frame.
  const left = spanTake.frameOf(EV.cutPage) - n
  const k = n >= cut ? smooth(Math.max(0, Math.min(1, 1 - (left - H.join.run) / H.join.over))) : 0
  const first = k > 0 ? mixSeat(rode, turned(inPicture(at, H.join.turn + POINTS + H.join.spin * Math.min(left, H.join.run)), sub(eye, glass.at)), k) : rode
  // At the roof he turns over in the picture, from point up to point down.
  let struck = roof
  while (struck > spanTake.frameOf(EV.window) && !(spanTake.ballAt(struck).vz > 0)) struck--
  const t = land > struck ? (n - struck) / (land - struck) : 0
  const round = t > 0 && t < 1 ? mixSeat(first, turned(inPicture(at, Math.PI * (0.5 - t)), sub(eye, glass.at), 1), Math.min(1, H.over.edge * (1 - t))) : first
  // Over the flight his tip is held on HQ's door (act 1 as one held point); it never turns to the beach.
  const seat = h.want > 0 ? mixSeat(round, held(n, glass, eye, world(h.aim)), h.want) : round
  // Off the last click he is still on the click's aim and comes round to this seat (the pose kit's act 8, as sequence 4 calls it).
  const click = has(EV.click3) ? spanTake.frameOf(EV.click3) : n - H.loose
  const loosed = n < click + H.loose ? drawBack({ n, aim: click, turn: 1, draw: click, click, glass, eye, point: world(hqDoor as P3), after: seat }) : seat
  // The one blow: the revolving door, struck along his own way.
  const blow = spanTake.frameOf(EV.blow)
  return seatPose(knocked(loosed, n, [{ n: blow, way: glassAt(blow).v, hard: H.blow }], { ring: H.ring }), glass)
}
