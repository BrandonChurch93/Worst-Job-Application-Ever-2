// PINBALL SCENE, THE COMET, the hero layer: the arrow sealed in his ball, and which act of the pose kit he does on which frame. A plain function of the frame.
// The acts are the pose builders' (kit/poses-2.ts, kit/seat.ts): a seat is a turn and a place in the glass, never a size, so nothing here stretches, squashes
// or scales him. The eye handed to every act is the eye of the lens that draws the frame (this sequence's own lens cell), on every frame, never another.
import { AXIS } from '../../../cursor/model/shape'
import type { Cursor } from '../contract'
import { glassOf, held, knocked, ride } from '../kit/poses-2'
import { add, cross, mixSeat, mul, seatPose, smooth, sub, turned, unit, type V3 } from '../kit/seat'
import { hero } from '../kit/s05-hero'
import { EV, type P3 } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'
import { lens } from './lens'

// The ball's middle over its foot, balls.
const HALF = 0.5
// Named numbers of his acting.
export const H = {
  // How hard the revolving door's blow knocks him, 0 to 1: he is not thrown off his line, the door gives.
  blow: 0.35,
  // The frames over which that blow rings in him: the frames the door resists him.
  ring: 4,
  // THE JOIN WITH THURSDAY'S FILM (the director's rulings T91 C 7 i and C 14, way B, 6:56 AM MT Dec 4): Thursday's first frame after the scene has his
  // point at `turn` radians as the old film's own view turns him (MEASURED by pin_take_5 from the old film's pose) and spins him `spin` radians a frame
  // with the clock, seen from the lens. The scene's last `run` frames lie on that same spin, carried back from Thursday's frame, so his angle and his
  // spin both run through the cut; over the `over` frames before them he comes round to it from his heading, with the pipe's bend, never in one frame.
  // A turn only: nothing of him is stretched, squashed or scaled.
  join: { turn: 2.3, spin: 0.53 / 2, run: 2, over: 5 }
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
  const rode = ride(n, glass, eye, { path: (m) => (n >= cut && m < cut ? back(m) : glassAt(m)).at })
  // In the pipe's bend he comes round to the turn Thursday's film takes him over with: a way in the picture's own plane, told from the lens of this frame.
  const left = spanTake.frameOf(EV.cutPage) - n
  const k = n >= cut ? smooth(Math.max(0, Math.min(1, 1 - (left - H.join.run) / H.join.over))) : 0
  const first = k > 0 ? mixSeat(rode, turned(inPicture(at, H.join.turn + POINTS + H.join.spin * Math.min(left, H.join.run)), sub(eye, glass.at)), k) : rode
  // Over the flight his tip is held on HQ's door (act 1 as one held point); it never turns to the beach.
  const seat = h.want > 0 ? mixSeat(first, held(n, glass, eye, world(h.aim)), h.want) : first
  // The one blow: the revolving door, struck along his own way.
  const blow = spanTake.frameOf(EV.blow)
  return seatPose(knocked(seat, n, [{ n: blow, way: glassAt(blow).v, hard: H.blow }], { ring: H.ring }), glass)
}
