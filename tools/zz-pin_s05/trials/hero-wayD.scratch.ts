// scratch, unread: would replace src/scenes/pinball/s05/hero.ts (md5 5e90e4d2fd984dab9075e97a4f76c314); under this line the trial byte for byte
// PINBALL SCENE, THE COMET, the hero layer: the arrow sealed in his ball, and which act of the pose kit he does on which frame. A plain function of the frame.
// The acts are the pose builders' (kit/poses-2.ts, kit/seat.ts): a seat is a turn and a place in the glass, never a size, so nothing here stretches, squashes
// or scales him. The eye handed to every act is the eye of the lens that draws the frame (this sequence's own lens cell), on every frame, never another.
import { AXIS } from '../../../cursor/model/shape'
import * as clock from '../clock'
import type { Cursor } from '../contract'
import { SHOW, glassOf, held, knocked, ride } from '../kit/poses-2'
import { SPEND_OVER, add, cross, dot, drooped, mixSeat, mul, seatPose, smooth, spending, spentLean, sub, turned, unit, type V3 } from '../kit/seat'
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
  // THE JOIN WITH THURSDAY'S FILM (the director's rulings T91 C 7 i, C 14 way B, C 23; Dec 4): Thursday's first frame after the scene has his point at
  // `turn` radians as the old film's own view turns him (MEASURED by pin_take_5 from the old film's pose) and spins him `spin` radians a frame with the
  // clock, seen from the lens. From the pipe's second blow (pipeTurn2) to the cut he lies on that same spin, carried back from Thursday's frame: one
  // even rate, one sense, through the cut. He comes to it from the pipe's first blow (pipeTurn1, the cap: the cause the viewer sees): there he lies
  // along the pipe, and from there he turns off his heading with the clock, slowly at first, so that on the second blow he is on Thursday's spin at
  // Thursday's rate. No frame is typed. A turn only: nothing of him is stretched, squashed or scaled.
  // WAY 1, WAY D (ruling T91 C 27; the scene's switch `pipeSpent`): from the first blow he spends himself and his point DROPS down the page by the
  // pose kit's droop, whole on the frame his spending is whole; this turn takes him up from that drooped line on the frame after and grows from
  // nothing there, so it meets the droop without a snap. With the switch off the turn begins on the first blow and there is no droop.
  join: { turn: 2.3, spin: 0.53 / 2 },
  // THE WAY DOWN (ruling T121 B 3): from the roof he comes at the lens, and point first he would be seen end on, his thick dark side to it. As he
  // falls from the roof to the landing he opens to the lens until this share of his length is seen, his white face whole, his point down the
  // picture to the drain; he keeps it to the cut into the pipe. A turn only.
  open: 0.95,
  // HIS TURN DOWN AT THE ROOF IS IN A PICTURE (ruling T121 B 2): he climbs point up and falls point down, and his heading turns over in one frame
  // at the top. Over `half` frames before the roof's burst (windowsRoof) and as many after it his point goes round in the picture's own plane,
  // from up, by the picture's right, to down, at one rate; on the first and last third of it he comes out of and into his heading. A turn only.
  over: { half: 3, edge: 3 }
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

// The angle of a way in the picture's own plane, as `inPicture` counts it, from the lens that draws the frame.
const angleIn = (at: Parameters<Cursor>[0], v: V3): number => {
  const l = lens(at)!
  const fwd = unit(sub(l.target as V3, l.eye as V3))
  const right = unit(cross(fwd, (l.up ?? [0, 1, 0]) as V3))
  return Math.atan2(dot(v, cross(right, fwd)), dot(v, right))
}
// A turn brought into one round, 0 and over.
const round1 = (a: number): number => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
// HIS POINT'S ANGLE IN THE PICTURE FROM THE PIPE'S FIRST BLOW TO THE CUT (see H.join). From the second blow: Thursday's spin carried back from the cut.
// Before it: his heading's angle less the turn he has made off it with the clock, which is none on the first blow and grows as a power of the way
// between the two blows; the power is the one that hands him to Thursday's spin at Thursday's rate on the second blow's frame.
// `t1`: the frame the turn begins after (the first blow, or with way 1 the frame his spending is whole).
const joined = (at: Parameters<Cursor>[0], headed: (m: number) => { tip: V3 }, t1: number): number => {
  const t2 = clock.at(EV.turn2), n = at.n
  const line = (m: number): number => H.join.turn + POINTS + H.join.spin * (spanTake.frameOf(EV.cutPage) - m)
  if (n >= t2) return line(n)
  const way = (m: number): number => angleIn({ ...at, n: m }, headed(m).tip)
  const whole = round1(way(t2) - line(t2))
  // How far his heading itself turns with the clock on the last frame before the second blow.
  const bend = Math.asin(Math.sin(way(t2 - 1) - way(t2)))
  const share = 1 - (H.join.spin - bend) / whole
  const power = share > 0 && share < 1 ? Math.log(share) / Math.log(1 - 1 / (t2 - t1)) : 1
  return way(n) - whole * Math.pow((n - t1) / (t2 - t1), power)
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
  // He point first along his heading on frame `m`, from the eye of the lens that draws that frame.
  const rideAt = (m: number, on: Parameters<Cursor>[0]): ReturnType<typeof ride> => ride(m, glassAt(m), lens(on)!.eye as V3, { path: (j) => (m >= cut && j < cut ? back(j) : glassAt(j)).at })
  const rode = ride(n, glass, eye, { path: (m) => (n >= cut && m < cut ? back(m) : glassAt(m)).at, show: SHOW + (H.open - SHOW) * open })
  // In the pipe he comes round to the turn Thursday's film takes him over with: a way in the picture's own plane, told from the lens of this frame.
  // WAY 1: the share of Thursday's exhausted state begins on the cap's blow and runs on over the frames where he is first seen (the kit's count);
  // his point drops by the same share, and the line he turns off from the frame it is whole is that drooped line.
  const piped = n >= cut && clock.has(EV.turn1) && clock.has(EV.turn2)
  const lid = piped ? clock.at(EV.turn1) : n
  const spent = (m: number): number => (piped ? spending(m, lid) : 0)
  const begin = piped && spentLean() > 0 ? Math.min(clock.at(EV.turn2) - 1, lid + SPEND_OVER) : lid
  const first = piped && n > begin ? turned(inPicture(at, joined(at, (m) => drooped(rideAt(m, { ...at, n: m }), spent(m)), begin)), sub(eye, glass.at)) : drooped(rode, spent(n))
  // At the roof he turns over in the picture, from point up to point down.
  const t = (n - (roof - H.over.half)) / (2 * H.over.half)
  const round = t > 0 && t < 1 ? mixSeat(first, turned(inPicture(at, Math.PI * (0.5 - t)), sub(eye, glass.at), 1), Math.min(1, H.over.edge * t, H.over.edge * (1 - t))) : first
  // Over the flight his tip is held on HQ's door (act 1 as one held point); it never turns to the beach.
  const seat = h.want > 0 ? mixSeat(round, held(n, glass, eye, world(h.aim)), h.want) : round
  // The one blow: the revolving door, struck along his own way.
  const blow = spanTake.frameOf(EV.blow)
  return seatPose(knocked(seat, n, [{ n: blow, way: glassAt(blow).v, hard: H.blow }], { ring: H.ring }), glass, {}, spent(n))
}
