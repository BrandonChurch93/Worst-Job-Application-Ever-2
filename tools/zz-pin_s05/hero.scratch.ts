// scratch, unread, drawn in part only: would replace src/scenes/pinball/s05/hero.ts (md5 5e90e4d2fd984dab9075e97a4f76c314); under this line the trial as it stands in work
// PINBALL SCENE, THE COMET, the hero layer: the arrow sealed in his ball, and which act of the pose kit he does on which frame. A plain function of the frame.
// The acts are the pose builders' (kit/poses-2.ts, kit/seat.ts): a seat is a turn and a place in the glass, never a size, so nothing here stretches, squashes
// or scales him. The eye handed to every act is the eye of the lens that draws the frame (this sequence's own lens cell), on every frame, never another.
import { AXIS } from '../../../cursor/model/shape'
import { at as frameAt, has } from '../clock'
import type { Cursor } from '../contract'
import { drawBack } from '../kit/poses-1'
import { SHOW, glassOf, held, knocked, ride } from '../kit/poses-2'
import { SPEND_OVER, add, cross, dot, drooped, mixSeat, mul, seatPose, smooth, spending, spentLean, sub, turned, unit, type V3 } from '../kit/seat'
import { hero } from '../kit/s05-hero'
import { BOUT, EV, rounds, standOn, type P3 } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'
import { hqDoor } from '../kit/standin-s04'
import { lens } from './lens'
import * as switches from '../switches'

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
  // WAY 1, WAY D (rulings T91 C 19, C 27, C 30; the scene's switch `pipeSpent`, read through the pose kit's `spentLean`): with it on he spends
  // himself from the pipe's first blow (pipeTurn1, the cap), his point drops down the page by the pose kit's droop and is at its lowest when his
  // spending is whole; from there he begins to tumble with the clock, from rest, his rate only growing until it is Thursday's, and he lies on
  // Thursday's spin from then to the cut. `start`: the power by which that rate grows from rest (1 is an even growth; over 1 it begins slower).
  // With the switch off nothing of this is done and the lines above stand to the last number.
  join: { turn: 2.3, spin: 0.53 / 2, run: 2, over: 5, start: 1.5 },
  // THE WAY DOWN (ruling T121 B 3): from the roof he comes at the lens, and point first he would be seen end on, his thick dark side to it. As he
  // falls from the roof to the landing he opens to the lens until this share of his length is seen, his white face whole, his point down the
  // picture to the drain; he keeps it to the cut into the pipe. A turn only.
  open: 0.95,
  // HIS TURN DOWN AT THE ROOF HAS A CAUSE THAT IS SEEN (rulings T121 B 2, T121 Q, R 3 and T119 o). He climbs point up and strikes the roof's
  // underside with his crown on the take's last window (`name`; a take without it: the first frame he no longer rises): on that frame he is
  // still point up and the blow rings in him (`hard`, `ring`: as the door's blow, along the way he came). From it to his landing his point goes
  // round in the picture's own plane, from up, by the picture's right, to down, AT ONE EVEN RATE, the whole of the fall, so that no frame's
  // step is larger than another's (the half turn over the frames the take gives the fall). On the landing he is on his way. A turn only.
  over: { name: 'window.6', hard: 0.35, ring: 3 },
  // THE DOOR BATS HIM BACK OUT (ruling T127 y 9): on a take that carries the sling's name (EV.sling) he never goes in, so nothing of the
  // roof is done to him: no strike at the last window and no turn down from it. The bat itself, on the sling's frame: he is thrown on his new
  // way and his arrow is left behind against the glass's back wall (`hard`, as the door's blow), swinging back over `ring` frames.
  // In the pipe on that way its two knocks ring in him too: the cap's (`lid`) and the last bend's (`bend`, the harder), each along the way he came.
  // Down the carpet from the bat he comes at the lens and point first would be seen end on, his dark side to it: he opens to the lens as on
  // the old way down (see `open`), over `turn` frames from the bat, and keeps it to the cut into the pipe.
  // The backhand's two blows before it (the slingshot's kick `kick`, the wing that meets him `meet`, the hardest) ring in him along the way he came.
  sling: { hard: 0.6, ring: 4, lid: 0.4, bend: 0.7, turn: 3, kick: 0.5, meet: 0.8 },
  // The take's stand on a blow, as the effects read it (`most` frames at the most, two places nearer than `near` balls are one); `word`: the
  // switch of the trial that turns him point first off every blow.
  stand: { word: 'pointFirstOffBlows', most: 4, near: 1e-6 }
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
// WAY 1, THE DROP FIRST (pin_pose_2's shape, ruling T91 C 28): HIS POINT'S ANGLE IN THE PICTURE FROM THE PIPE'S FIRST BLOW TO THE CUT. `headed` is his
// DROOPED seat on a frame (the kit's `drooped` with the kit's `spending`: his point sinks as he spends himself and is at its lowest on the frame the
// share is whole), so no angle of the droop is typed here. Until that frame he makes no turn of this hero's at all. From it the turn takes him, from
// rest and from that lowest angle (his heading is not followed any more: he is spent and tumbles): its rate grows from none to Thursday's and is
// Thursday's from then on; from the second blow (pipeTurn2) it is Thursday's spin carried back from the cut. The rate never falls and is never over
// Thursday's.
const tumbled = (at: Parameters<Cursor>[0], headed: (m: number) => { tip: V3 }): number => {
  const t1 = frameAt(EV.turn1), t2 = frameAt(EV.turn2), n = at.n
  const line = (m: number): number => H.join.turn + POINTS + H.join.spin * (spanTake.frameOf(EV.cutPage) - m)
  if (n >= t2) return line(n)
  const way = (m: number): number => angleIn({ ...at, n: m }, headed(m).tip)
  const low = Math.min(t1 + SPEND_OVER, t2 - 1), span = t2 - low, most = H.join.spin, start = H.join.start
  if (n <= low) return way(n)
  const from = way(low), all = round1(from - line(t2)), k = n - low
  // The frames the rate takes to grow to Thursday's: what the span leaves over when the whole turn is made (told, none typed).
  const grow = ((span - all / most) * (start + 1)) / start
  // A span too short or too long for that shape: one power of the way.
  if (!(grow > 0) || grow > span) return from - all * Math.pow(k / span, all > most && span > 1 ? Math.max(1, Math.log(1 - most / all) / Math.log(1 - 1 / span)) : 1)
  return from - (k < grow ? (most * Math.pow(k, start + 1)) / ((start + 1) * Math.pow(grow, start)) : most * (k - (grow * start) / (start + 1)))
}

const pointOn = (): boolean => (switches as Record<string, unknown>)[H.stand.word] === true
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
  const roof = spanTake.frameOf(EV.roof)
  // The frame of the roof's strike.
  let struck = roof
  while (struck > spanTake.frameOf(EV.window) && !(spanTake.ballAt(struck).vz > 0)) struck--
  struck = has(H.over.name) ? spanTake.frameOf(H.over.name) : struck + 1
  const land = spanTake.frameOf(EV.winLand)
  // On the way down he is open to the lens (see `open`) from his landing, where his turn ends.
  const open = has(EV.sling) || has(EV.meet) ? (n >= cut ? 0 : smooth(Math.max(0, Math.min(1, (n - frameAt(EV.blow) + H.sling.turn) / H.sling.turn)))) : n >= cut || n < land ? 0 : 1
  // POINT FIRST INTO AND OFF EVERY BLOW OF THE BOUT (ruling T130 aq 1, point 3), behind its own word: on a blow's own frame and through its
  // stand he still points the way he came in; from the frame after, his heading does not look back past the blow, so he is point first on
  // his new way from the first frame he is off it.
  const blows = pointOn() && (has(EV.sling) || has(EV.meet)) ? [frameAt(EV.blow), ...[BOUT.fling, BOUT.kick, BOUT.catch, BOUT.hurl, BOUT.bat].flatMap((fam) => rounds(fam, has).map(frameAt))].map((f) => f + standOn(spanTake, f, H.stand.most, H.stand.near) + 1).filter((f) => f <= n) : []
  const since = blows.length && n < cut ? { since: Math.max(...blows) } : {}
  const rode = ride(n, glass, eye, { ...since, path: (m) => (n >= cut && m < cut ? back(m) : glassAt(m)).at, show: SHOW + (H.open - SHOW) * open })
  // In the pipe's bend he comes round to the turn Thursday's film takes him over with: a way in the picture's own plane, told from the lens of this frame.
  const left = spanTake.frameOf(EV.cutPage) - n
  const k = n >= cut ? smooth(Math.max(0, Math.min(1, 1 - (left - H.join.run) / H.join.over))) : 0
  const laid = k > 0 ? mixSeat(rode, turned(inPicture(at, H.join.turn + POINTS + H.join.spin * Math.min(left, H.join.run)), sub(eye, glass.at)), k) : rode
  // WAY 1: from the cap's blow he is in Thursday's exhausted state by the pose kit's share, drooped and then tumbling (see H.join).
  const spends = n >= cut && spentLean() > 0 && has(EV.turn1) && has(EV.turn2)
  const lid = spends ? frameAt(EV.turn1) : n
  const spent = spends ? spending(n, lid) : 0
  // He point first along his heading on frame `m`, from the eye of the lens that draws that frame.
  const rideAt = (m: number, on: Parameters<Cursor>[0]): ReturnType<typeof ride> => ride(m, glassAt(m), lens(on)!.eye as V3, { path: (j) => (m >= cut && j < cut ? back(j) : glassAt(j)).at })
  const first = spends ? (n > lid ? turned(inPicture(at, tumbled(at, (m) => drooped(rideAt(m, { ...at, n: m }), spending(m, lid)))), sub(eye, glass.at)) : rode) : laid
  // At the roof he turns over in the picture, from point up on the strike's frame to point down on his landing.
  const t = land > struck ? (n - struck) / (land - struck) : 1
  const slung = has(EV.sling) || has(EV.meet)
  const round = !slung && t >= 0 && t < 1 ? turned(inPicture(at, Math.PI * (0.5 - t)), sub(eye, glass.at), 1) : first
  // Over the flight his tip is held on HQ's door (act 1 as one held point); it never turns to the beach.
  const seat = h.want > 0 ? mixSeat(round, held(n, glass, eye, world(h.aim)), h.want) : round
  // Off the last click he is still on the click's aim and comes round to this seat (the pose kit's act 8, as sequence 4 calls it).
  const click = has(EV.click3) ? spanTake.frameOf(EV.click3) : n - H.loose
  const loosed = n < click + H.loose ? drawBack({ n, aim: click, turn: 1, draw: click, click, glass, eye, point: world(hqDoor as P3), after: seat }) : seat
  // The one blow: the revolving door, struck along his own way.
  const blow = spanTake.frameOf(EV.blow)
  // The roof's strike rings in him along the way he came up.
  const rung = knocked(loosed, n, [{ n: blow, way: glassAt(blow).v, hard: H.blow }], { ring: H.ring })
  if (slung) {
    // Every blow of the bout and the save rings in him along the way he came to it (the families of BOUT); the door's throws ring against the way he leaves.
    const thrown = [...(has(EV.sling) ? [EV.sling] : []), ...rounds(BOUT.hurl, has), ...rounds(BOUT.fling, has)].map((name) => ({ n: frameAt(name), way: mul(glassAt(frameAt(name) + 1).v, -1), hard: H.sling.hard }))
    const pipe = [...rounds(BOUT.kick, has).map((name) => [name, H.sling.kick] as const), ...rounds(BOUT.catch, has).map((name) => [name, H.sling.meet] as const), ...rounds(BOUT.bat, has).map((name) => [name, H.sling.kick] as const), [EV.turn1, H.sling.lid] as const, [EV.turn2, H.sling.bend] as const].filter(([name]) => has(name)).map(([name, hard]) => ({ n: frameAt(name), way: glassAt(frameAt(name) - 1).v, hard }))
    return seatPose(knocked(rung, n, [...thrown, ...pipe], { ring: H.sling.ring }), glass, {}, spent)
  }
  return seatPose(knocked(rung, n, [{ n: struck, way: glassAt(struck - 1).v, hard: H.over.hard, turn: -1 }], { ring: H.over.ring }), glass, {}, spent)
}
