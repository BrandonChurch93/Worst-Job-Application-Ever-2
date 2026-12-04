// scratch, unread: would replace src/scenes/pinball/s05/hero.ts (md5 5e90e4d2fd984dab9075e97a4f76c314); under this line the trial byte for byte
// PINBALL SCENE, THE COMET, the hero layer: the arrow sealed in his ball, and which act of the pose kit he does on which frame. A plain function of the frame.
// The acts are the pose builders' (kit/poses-2.ts, kit/seat.ts): a seat is a turn and a place in the glass, never a size, so nothing here stretches, squashes
// or scales him. The eye handed to every act is the eye of the lens that draws the frame (this sequence's own lens cell), on every frame, never another.
import { AXIS } from '../../../cursor/model/shape'
import * as clock from '../clock'
import { has } from '../clock'
import type { Cursor } from '../contract'
import { drawBack } from '../kit/poses-1'
import { SHOW, glassOf, held, knocked, ride } from '../kit/poses-2'
import { add, cross, dot, drooped, mixSeat, mul, seatPose, smooth, SPEND_OVER, spending, spentLean, sub, turned, unit, type V3 } from '../kit/seat'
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
  // THE JOIN WITH THURSDAY'S FILM (the director's rulings T91 C 7 i, C 14 way B, C 23; Dec 4): Thursday's first frame after the scene has his point at
  // `turn` radians as the old film's own view turns him (MEASURED by pin_take_5 from the old film's pose) and spins him `spin` radians a frame with the
  // clock, seen from the lens. From the pipe's second blow (pipeTurn2) to the cut he lies on that same spin, carried back from Thursday's frame: one
  // even rate, one sense, through the cut. He comes to it from the pipe's first blow (pipeTurn1, the cap: the cause the viewer sees): there he lies
  // along the pipe, and from there he turns off his heading with the clock, slowly at first, so that on the second blow he is on Thursday's spin at
  // Thursday's rate. No frame is typed and he never turns back. A turn only: nothing of him is stretched, squashed or scaled.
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
// WAY 1 (D): the power by which the rate of his turn grows from rest after his lowest point (1 is an even growth; over 1 it begins slower).
const START = 1.5
// A turn brought into one round, 0 and over.
const round1 = (a: number): number => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
// HIS POINT'S ANGLE IN THE PICTURE FROM THE PIPE'S FIRST BLOW TO THE CUT (see H.join). From the second blow: Thursday's spin carried back from the cut.
// Before it: his heading's angle less the turn he has made off it with the clock, which is none on the first blow and grows as a power of the way
// between the two blows; the power is the one that hands him to Thursday's spin at Thursday's rate on the second blow's frame.
const joined = (at: Parameters<Cursor>[0], headed: (m: number) => { tip: V3 }, drops = false): number => {
  const t1 = clock.at(EV.turn1), t2 = clock.at(EV.turn2), n = at.n
  const line = (m: number): number => H.join.turn + POINTS + H.join.spin * (spanTake.frameOf(EV.cutPage) - m)
  if (n >= t2) return line(n)
  const way = (m: number): number => angleIn({ ...at, n: m }, headed(m).tip)
  const whole = round1(way(t2) - line(t2))
  // How far his heading itself turns with the clock on the last frame before the second blow.
  const bend = Math.asin(Math.sin(way(t2 - 1) - way(t2)))
  const share = 1 - (H.join.spin - bend) / whole
  const power = share > 0 && share < 1 ? Math.log(share) / Math.log(1 - 1 / (t2 - t1)) : 1
  if (!drops) return way(n) - whole * Math.pow((n - t1) / (t2 - t1), power)
  // WAY 1, THE DROP FIRST (ruling T91 C 27, way D): `headed` is then his DROOPED seat (the kit's `drooped` with the kit's `spending`: his point sinks as he
  // spends himself and is at its lowest on the frame the share is whole), so no angle of the droop is typed here. Until that frame he makes no turn of
  // this hero's at all. From it the turn takes him, from rest and from that lowest angle (his heading is not followed any more: he is spent and tumbles):
  // its rate grows from none to Thursday's (as the frames gone to the power `START`: the lowest point is as good as held one frame and nothing snaps) and
  // is Thursday's from then to the second blow, where he lies on Thursday's spin. The rate never falls and is never over Thursday's.
  const low = Math.min(t1 + SPEND_OVER, t2 - 1), span = t2 - low, most = H.join.spin
  if (n <= low) return way(n)
  const from = way(low), all = round1(from - line(t2)), k = n - low
  // The frames the rate takes to grow to Thursday's: what the span leaves over when the whole turn is made (told, none typed).
  const grow = ((span - all / most) * (START + 1)) / START
  // A span too short or too long for that shape: one power of the way, as with the switch off.
  if (!(grow > 0) || grow > span) return from - all * Math.pow(k / span, all > most && span > 1 ? Math.max(1, Math.log(1 - most / all) / Math.log(1 - 1 / span)) : 1)
  return from - (k < grow ? (most * Math.pow(k, START + 1)) / ((START + 1) * Math.pow(grow, START)) : most * (k - (grow * START) / (START + 1)))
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
  const first = n >= cut && clock.has(EV.turn1) && clock.has(EV.turn2) && n > clock.at(EV.turn1) ? turned(inPicture(at, joined(at, (m) => drooped(rideAt(m, { ...at, n: m }), spending(m, clock.at(EV.turn1))), spentLean() > 0)), sub(eye, glass.at)) : rode
  // At the roof he turns over in the picture, from point up to point down.
  const t = (n - (roof - H.over.half)) / (2 * H.over.half)
  const round = t > 0 && t < 1 ? mixSeat(first, turned(inPicture(at, Math.PI * (0.5 - t)), sub(eye, glass.at), 1), Math.min(1, H.over.edge * t, H.over.edge * (1 - t))) : first
  // Over the flight his tip is held on HQ's door (act 1 as one held point); it never turns to the beach.
  const seat = h.want > 0 ? mixSeat(round, held(n, glass, eye, world(h.aim)), h.want) : round
  // Off the last click he is still on the click's aim and comes round to this seat (the pose kit's act 8, as sequence 4 calls it).
  const click = has(EV.click3) ? spanTake.frameOf(EV.click3) : n - H.loose
  const loosed = n < click + H.loose ? drawBack({ n, aim: click, turn: 1, draw: click, click, glass, eye, point: world(hqDoor as P3), after: seat }) : seat
  // The one blow: the revolving door, struck along his own way.
  const blow = spanTake.frameOf(EV.blow)
  // WAY 1 (T91 C 19, C 22): the share of Thursday's exhausted state begins on the cap's blow and runs on over the frames where he is first seen (the kit's count).
  return seatPose(knocked(loosed, n, [{ n: blow, way: glassAt(blow).v, hard: H.blow }], { ring: H.ring }), glass, {}, clock.has(EV.turn1) ? spending(n, clock.at(EV.turn1)) : 0)
}
