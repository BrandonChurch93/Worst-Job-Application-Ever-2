// scratch, unread: sequence 4's hero layer with the word struckTurn, off. Less this line it lies as src/scenes/pinball/s04/hero.ts beside a kit/poses-2.ts that has struckRide.
// PINBALL SCENE, HE PLAYS, the hero layer: which act of the arrow on which frame. pin_s04's file. A plain function of the frame; frames by name.
// The acts are the pose builders' (kit/poses-1.ts, kit/poses-2.ts, kit/seat.ts): a Seat is a turn and a place in the glass, never a size, so nothing
// here stretches, squashes or scales him. The lens's eye is read from this sequence's own lens cell, so his face is turned to whatever lens is laid.
import type { At, Cursor } from '../contract'
import { homePose } from '../../../stage/camera'
import { BALL, FLIP_REACH, table } from '../../../table/layout'
import { ballAt, frameOf, hasFrame, namesLike, steelAt, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, hqDoor } from '../kit/standin-s04'
import { aimed, seatPose, swung, type Glass, type Seat, type V3 } from '../kit/seat'
import { backOnce, facing, seenHeading, glassOf, held, knocked, ride, struckRide, want, type Blow, type Comer } from '../kit/poses-2'
import { JAB, TAP, drawBack, pointClick } from '../kit/poses-1'
import { lens } from './lens'
import { N, lockFrom } from './table'

// The named numbers of his acting: frames, unless said.
export const H = {
  // HE CALLS HIS SHOT: from the coil's mouth his tip is on the sign You're Fired this many frames later.
  call: 6,
  // How hard the sign he rams knocks him, 0 to 1 (the steel ball's blow, square on him, is 1: it stops him dead).
  ram: 0.8,
  // A slingshot's blow knocks him this hard (slingWire, the two banks, the kick back). EVERY BLOW'S ANSWER holds on the name's frame and this many
  // after it, dying (the pose kit's law for every blow).
  sling: 0.5, hold: 3,
  // Act 5 has this many frames from its beginning to the click where the take gives the room (pin_pose_1: 35 or more): on way C he plants in the
  // drop, the dead flipper ahead of him, and is on it to the click.
  room: 35,
  // His point goes to the steel ball this many frames after the doors' bang and is on it this many later; he comes round point first over this
  // many frames from steelHome; the steel ball is home this long after its blow if the take does not name it (the pose kit's call sheet 4).
  turn: 2, onIt: 5, round: 10, home: 13,
  // ACTS 6 AND 7 (pin_pose_2's call). Rammed back off the sign he comes round over `lead` frames and his point
  // LEADS HIS WAY; he turns to the steel ball that comes after him so late that he is on it `faced` frames before its blow (the turn takes `onIt`).
  // The steel ball's blow is a BUILT throw: fullest `build` frames after its own (the film's next picture), held as the law of every blow says. Then
  // his point comes back ONCE: from the frame after the hold it goes by steps that are each smaller than the last to the heading he has at
  // the flipper, never past it, and is ON THE FLIPPER `before` frames before flipperOn; it holds there through the click to catchHeld. Two turns in
  // all: thrown down by the blow, back once. No hunt, no swing through his line.
  lead: 6, faced: 7, build: 2, before: 2,
  // THE HAMMERED ROAD (pin_pose_2's call): on a take that gives his fall from the steel ball no room for a way back, he is thrown
  // from blow to blow and nothing of him waits. Two blows after the sign: the slingshot's kick back (as hard as any slingshot's) and the steel ball's.
  // Each throws his point as far as `far` radians at its hardest, TOWARD the way it sends him, and he is point first on the leg after it within
  // `lead` frames, or by the next blow where that is nearer.
  far: 1.6,
  // After a blow's hold its throw rings out over about this many frames, evenly, with no step against his turn.
  ring: 5,
  // A blow that turns him back on his own way to within this of half a round (radians): his point goes round the way the blow throws it.
  about: 0.26,
  // Act 5 at the flipper: the last frames before the click in which he is held dead still (the pose sheet: 20; the kit shortens it to the room there is).
  still: 20,
  // Act 5 begins this many frames before the flipper has him: he plants while he still rolls onto it, so that the act has the room it asks for
  // (pin_pose_1: 35 frames or more from its beginning to the click).
  plant: 2, told: 8,
  // He begins to turn onto HQ's door this many frames after it lights (he answers the light).
  sees: 1,
  // The flipper's top lies this high over the floor, in balls.
  top: 0.46,
  // STRUCK ON THE RIDE (this file's own word `struckTurn`, off as committed: off, every seat is as it was). On, a blow the take names on a stretch
  // where he only rides (the stems in RIDDEN) is played by the pose kit's one call for such blows: his point comes round over some frames from the
  // way he came in to the way he goes, with the blow's throw laid on that line, so no frame turns his point right about. The call has him from the
  // blow's own frame until his next act takes him (the flipper, `before` frames ahead of flipperOn; else this sequence's border).
  struckTurn: false
  // Act 8's lean is the pose kit's own number (pin_pose_1): none is handed in here.
}
const world = (p: readonly number[]): V3 => [p[0]! * BALL - 960, 540 - p[1]! * BALL, p[2]! * BALL]
const RIGHT = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!
// The place under his tip at the flipper: the right Street flipper's back, a third of its length from its tip, at the angle it has on that frame.
// The place he points at on the flipper (act 5): on its top, on its middle line, straight across from his glass on that frame, so that his point is
// held still while he rolls along it and the draw-off before the click reads (pin_pose_1).
const flipperPlace = (n: number): V3 => {
  const a = (trackAt('flipper.5', n) * Math.PI) / 180, ux = -Math.cos(a), uy = Math.sin(a), b = ballAt(n)
  // (never off its ends: while he is still coming down the slope at it, the place is the nearest of the flipper's own top)
  const along = Math.min(FLIP_REACH, Math.max(0, (b.x - RIGHT.pivot[0]) * ux + (b.y - RIGHT.pivot[1]) * uy))
  return world([RIGHT.pivot[0] + ux * along, RIGHT.pivot[1] + uy * along, F2 + H.top])
}
// WHERE HIS POINT IS IN THE CALLED SHOT (the pose kit's call): on the HOUSE along his way, the place on the firehouse's wall he strikes on
// signHit, read off the take (half a ball before his middle along the way he comes in). The pointer's ring, the flash and the fire stay on the sign.
const RAM = (): V3 => { const s = frameOf(N.signHit), g = glassOf(ballAt(s)), w = glassOf(ballAt(s - 1)).v, l = Math.hypot(...w) || 1; return [g.at[0] + (w[0] / l) * (BALL / 2), g.at[1] + (w[1] / l) * (BALL / 2), g.at[2] + (w[2] / l) * (BALL / 2)] }
const DOOR = world(hqDoor)
// Which way a ball was going just after a frame, in the stage's world.
const wayOf = (b: { vx: number; vy: number; vz: number }): V3 => [b.vx, -b.vy, b.vz]
// The ball's middle on a frame, in the stage's world: with it a blow that turns the ball in one frame brings his tip round over a few frames.
const path = (n: number): V3 => { const b = ballAt(n); return world([b.x, b.y, b.z + 0.5]) }

// The blows he only rides through, by the stem of the take's name (bare for the first, numbered after it).
const RIDDEN = ['topStrike']
// His seat on a frame, for a lens whose eye is `eye`.
export const seatAt = (n: number, eye: V3): { seat: Seat; glass: Glass } => {
  const own = acted(n, eye)
  if (!H.struckTurn) return own
  const f = frameOf, inside = (x: string): boolean => hasFrame(x) && f(x) >= f(N.in) && f(x) < f(N.out)
  const blows = RIDDEN.flatMap((stem) => [stem, ...namesLike(stem).map((x) => x.name)]).filter(inside).map((x) => f(x)).sort((a, b) => a - b)
  const last = blows.filter((b) => b <= n).pop()
  if (last === undefined) return own
  const until = inside(N.flipperOn) && f(N.flipperOn) > last ? f(N.flipperOn) - H.before : f(N.out)
  return n < until ? { seat: struckRide(n, own.glass, eye, blows, path), glass: own.glass } : own
}
// His seat by his own acts.
const acted = (n: number, eye: V3): { seat: Seat; glass: Glass } => {
  const f = frameOf, glass = glassOf(ballAt(n))
  const done = (seat: Seat): { seat: Seat; glass: Glass } => ({ seat, glass })
  // A blow of the table on him, by its name: he is thrown the way he leaves it, and his answer holds on the name's frame and the three after.
  const struck = (seat: Seat, names: readonly string[], hard: number): Seat => knocked(seat, n, names.filter(hasFrame).map((x): Blow => ({ n: f(x), way: wayOf(ballAt(f(x) + 1)), hard })), { hold: H.hold })
  // 4.1 and the coil: point first (act 6). From here on he never tumbles again unless struck. The left slingshot's blow onto the wire (slingWire).
  // (When the take names no coil, nothing of this is played.)
  const rides = ride(n, glass, eye, { path })
  if (hasFrame(N.coilOut) && n < f(N.coilOut)) return done(struck(rides, [N.slingWire], H.sling))
  // A STAND (the take's clock stands on a hard touch: the touch's frame and some more are one moment): how many frames after `m` are the same moment.
  const stand = (m: number): number => { let c = 0; while (c < 8 && ballAt(m + c).rate === 0) c++; return c }
  const hit = f(N.stop), rests = stand(hit)
  const glance = Math.hypot(...glassOf(ballAt(hit + rests + 2)).v) > 1
  // THE HAMMERED ROAD: asked of the take. He is knocked on, and between the end of the steel ball's stand and the flipper there is no room for the
  // way back of the road below (its hold and two frames more).
  // THE RETURN: the take may name more blows on him after the steel ball's first (the kick back again, the steel ball again, the kick up, the top
  // wall's strike), each name bare for the first and numbered after it: every one the take names inside this sequence is a blow of the road.
  const numbered = (stem: string): string[] => [stem, ...namesLike(stem).map((x) => x.name)].filter((x) => hasFrame(x) && f(x) >= f(N.in) && f(x) < f(N.out))
  const more = ([['kickBack', H.sling], ['steelHit', 1], ['kickUp', H.ram], ['topStrike', H.ram]] as const).flatMap(([stem, hard]) => numbered(stem).map((x) => [x, hard] as const))
  if (glance && hasFrame(N.flipperOn) && (f(N.flipperOn) - hit - rests < H.hold + H.before + 3 || more.some(([x]) => f(x) > hit))) {
    const unitOf = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
    const along = (g: Glass, e: V3, v: V3): Seat => { const u = unitOf(v); return aimed(g, e, [g.at[0] + u[0] * BALL, g.at[1] + u[1] * BALL, g.at[2] + u[2] * BALL]) }
    const near = (a: number): number => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))
    // The blows on him in this sequence, in the take's order (the two banks, the sign, the kick back, the steel ball, and the return's; one of a frame): its frame, its stand, how hard, the way he came into it and the way it sends him.
    const blows = ([[N.bank1, H.sling], [N.bank2, H.sling], [N.signHit, H.ram], [N.kickBack, H.sling], [N.stop, 1], ...more] as const).filter(([x], i, all) => hasFrame(x) && all.findIndex(([y]) => f(y) === f(x)) === i).map(([x, hard]) => {
      const at = f(x), rest = stand(at)
      return { at, rest, hard, into: glassOf(ballAt(at - 1)).v, on: glassOf(ballAt(at + rest + 1)).v }
    }).sort((a, b) => a.at - b.at)
    // The frame as he plays it: a stand's frames are all the blow's own, so its throw is held as struck through the stand and goes on after it.
    const played = (m: number): number => m - blows.reduce((a, b) => a + Math.min(b.rest, Math.max(0, m - b.at)), 0)
    // Which way round a blow throws his point: toward the way it sends him, as the lens of the blow's own frame sees it (the one sense on every frame).
    // `round`: the same sense as the picture turns (1: with the clock). `about`: the blow turns him back on his own way, near half a round (within
    // `H.about` of it): there is no shorter way round, so he goes round the way the blow throws him.
    const sense = (b: (typeof blows)[number]): { turn: 1 | -1; round: 1 | -1; about: boolean } => {
      const g = glassOf(ballAt(b.at)), e = eyeAt({ n: b.at } as At), was = along(g, e, b.into), head = seenHeading(was, g, e)
      const goes = near(seenHeading(along(g, e, b.on), g, e) - head), one = near(seenHeading(knocked(was, 1, [{ n: 0, way: [1, 0, 0], turn: 1 }], { hold: H.hold }), g, e) - head)
      return { turn: goes * one >= 0 ? 1 : -1, round: goes >= 0 ? 1 : -1, about: Math.abs(goes) > Math.PI - H.about }
    }
    // The leg he is on: after the last blow struck by now. His line on it: from the way he came into that blow he comes round, slow at both ends,
    // onto the way he goes, point first by the next blow or the flipper.
    // HE CALLS HIS SHOT here too: once he is round on the leg to the sign, his point locks on the sign as below.
    const shot = (seat: Seat, from: number): Seat => (hasFrame(N.signHit) && n < f(N.signHit) && f(lockFrom()) <= n ? want(n, glass, eye, [{ from: Math.max(f(lockFrom()), from), at: RAM(), over: H.call }], { rest: seat }) : seat)
    const b = blows.filter((x) => x.at <= n).pop()
    if (!b) return done(shot(rides, n))
    const since = b.at + b.rest, way = sense(b)
    const next = Math.min(...blows.filter((x) => x.at > b.at).map((x) => x.at), hasFrame(N.flipperOn) && f(N.flipperOn) > since ? f(N.flipperOn) : Infinity)
    const over = Math.max(1, Math.min(H.lead, next - since))
    // (Turned back on his way: his point goes round in the picture, the way the blow throws it, slow at both ends, from the way he came in to the
    // way he goes; never by the mix of two seats that face each other, which snaps in one frame.)
    const about = (): Seat => {
      const on = ride(n, glass, eye, { since, path }), u = Math.min(1, Math.max(0, (n - since) / over)), e = unitOf([eye[0] - glass.at[0], eye[1] - glass.at[1], eye[2] - glass.at[2]])
      const to = seenHeading(on, glass, eye), from = seenHeading(along(glass, eye, b.into), glass, eye)
      let turn = near(to - from)
      if (turn * way.round < 0) turn += way.round * 2 * Math.PI
      return swung(on, e, turn * (1 - u * u * (3 - 2 * u)))
    }
    const line = way.about ? about() : ride(n, glass, eye, { since, from: along(glass, eye, b.into), over, path, soft: true })
    // The newest blow's throw only: it cuts off the one before it, and it rings out by its own law, whatever comes after.
    const road = knocked(shot(line, since + over), played(n), [{ n: played(b.at), way: b.on, hard: b.hard, turn: way.turn } satisfies Blow], { hold: H.hold, ring: H.ring, swing: H.far })
    // The flipper's two clicks are the click builder's taps, each a few frames on its own click; with no tap asked he rides the road through them.
    if (!TAP.short) return done(road)
    const five = pointClick({ n, land: f(N.flipperOn), click: f(N.click2), glass, eye, point: flipperPlace(n), rest: road, after: road })
    return done(drawBack({ n, aim: f(N.click3), turn: 1, draw: f(N.click3), click: f(N.click3), glass, eye, point: DOOR, from: five, after: rides }))
  }
  // HE CALLS HIS SHOT: his point leads his flight on the legs up the Street and locks on the sign You're Fired from bank.2 (act 1, one
  // mark); each bank knocks it off and he brings it back.
  if (n < f(N.signHit)) return done(struck(want(n, glass, eye, [{ from: f(lockFrom()), at: RAM(), over: H.call }], { rest: rides }), [N.bank1, N.bank2], H.sling))
  // ACTS 6 AND 7 ON THE TAKE'S OWN ROAD (the pose kit's call: pin_pose_2's call sheet 4). He rams the sign: signHit throws his point off and it stays
  // on what he rammed as he is thrown back. From the doors' bang + `turn` his point goes to the ONE steel ball and stays on it as it comes after him
  // and through the kick back (no knock there: the slingshot's flash tells the kick). steelHit, square on him, throws his point off (the law of every
  // blow: the name's frame and the three after, dying); he comes back onto where the blow came from and WATCHES IT HOME; from steelHome he comes
  // round, point first down the Street as he begins to roll (a coal).
  const k = N.steelHit.length, out0 = f(N.steelOut[k - 1]!)
  const doors = hasFrame(N.houseDoors) ? f(N.houseDoors) : out0, home = hasFrame(N.steelHome) ? f(N.steelHome) : hit + H.home
  // (Thrown back, he comes round from the WAY HE RAMMED IN, a way and not a place: the place itself goes by him as he is thrown back past it.)
  const into = glassOf(ballAt(f(N.signHit) - 1)).v, far = Math.hypot(...into) || 1
  const ramWay = aimed(glass, eye, [glass.at[0] + (into[0] / far) * BALL, glass.at[1] + (into[1] / far) * BALL, glass.at[2] + (into[2] / far) * BALL])
  const rammed = knocked(ride(n, glass, eye, { since: f(N.signHit), from: glance ? ramWay : held(n, glass, eye, RAM()), over: H.lead, path, soft: true }), n, [{ n: f(N.signHit), way: glassOf(ballAt(f(N.signHit))).v, hard: H.ram, turn: 1 }], { hold: H.hold, ring: 5, swing: 1.6 })
  // The steel ball's place: while it is not on the table, where it left the doors (before) and where it went home (after).
  const s = steelAt(k, n) ?? (n < hit ? steelAt(k, out0) ?? steelAt(k, out0 + 1) : steelAt(k, home - 1) ?? steelAt(k, hit)) ?? steelAt(k, hit - 1)!
  const b = steelAt(k, hit - 1)!, long = Math.hypot(b.vx, b.vy) || 1, way: V3 = [b.vx / long, -b.vy / long, 0]
  const from = aimed(glass, eye, [glass.at[0] - way[0] * BALL, glass.at[1] - way[1] * BALL, glass.at[2] - way[2] * BALL])
  // THE GLANCING BLOW (pin_pose_2's call): where the take knocks him on down the page (he still moves two frames after the blow) the blow
  // throws his point on its frame and the three after, he lets the steel ball go inside those four, and then HIS POINT LEADS HIS FALL to the flipper:
  // no watching it home, no turn that is not under a blow. Read off the take itself; on a take that stops him dead the watch home plays as before.
  // (the glance: the frame his point is on the flipper, `before` flipperOn where the take names it; the frames his way back has, from the frame after
  // the hold to that frame)
  const onIt = hasFrame(N.flipperOn) ? f(N.flipperOn) - H.before : f(N.click2) - H.told, back = Math.max(2, onIt - hit - H.hold - 1)
  const rest = n < hit ? rammed : glance ? ride(n, glass, eye, { since: hit, path, or: [0, -1, 0] }) : ride(n, glass, eye, { since: home, from, over: H.round, path, or: [0, -1, 0] })
  const comers: Comer[] = [{ at: world([s.x, s.y, s.z + 0.5]), from: glance ? Math.max(doors + H.turn, hit - H.faced - H.onIt) : doors + H.turn, over: H.onIt, hit, way, hard: 1, ...(glance ? { build: H.build, round: -1 as const } : {}) }]
  // BACK ONCE: knocked on, from the frame after the hold his point leaves the throw as it stood on the last held frame and comes round to
  // the flipper he will land on: one turn, each step smaller than the last as the lens sees it, none back, on the flipper on `onIt`. The lens and
  // the flipper both move under him as he falls, so the two ends of the turn are read where they stand: the throw on the first frame of the way
  // back, the flipper on its last, each with the eye its own frame is drawn with.
  const last = hit + H.hold
  const thrown = (m: number, g: Glass, e: V3): Seat => facing(last, g, e, comers, { rest: ride(m, g, e, { since: hit, path, or: [0, -1, 0] }), back: 1, hold: H.hold, ring: back })
  const flip = (m: number, g: Glass, e: V3): Seat => aimed(g, e, flipperPlace(m))
  const seen = (m: number, of: (m: number, g: Glass, e: V3) => Seat): number => { const g = glassOf(ballAt(m)), e = eyeAt({ n: m } as At); return seenHeading(of(m, g, e), g, e) }
  const rolls = glance && n > last
    ? backOnce(thrown(n, glass, eye), flip(n, glass, eye), n - last - 1, back, glass, eye, { from: seen(last + 1, thrown), to: seen(onIt, flip) })
    : facing(n, glass, eye, comers, { rest, ...(glance ? { back: 4 } : {}), hold: H.hold, ring: glance ? back : 9 })
  // 4.4, act 5: in the drop he plants, points at the dead flipper (ahead of him, then under him), is held still, and clicks at click2: THE SAVE
  //. He has come round before he plants.
  // (However short the take makes the drop, his point is on the flipper `told` frames before the click.)
  const land = Math.min(f(N.click2) - H.told, Math.max(home + H.round, Math.min(hasFrame(N.flipperOn) ? f(N.flipperOn) + H.plant : f(N.click2), f(N.click2) - H.room)))
  const five = glance
    ? pointClick({ n, land: onIt, click: f(N.click2), glass, eye, point: flipperPlace(n), rest: rolls, still: f(N.click2) - JAB - onIt, plant: false, lift: 0 })
    : pointClick({ n, land, click: f(N.click2), glass, eye, point: flipperPlace(n), rest: rolls, still: H.still })
  // 4.5: THE DECISION. He lands pointing as he came; HQ's door lights; he ANSWERS it, his tip swinging onto the lit door; then he is drawn like an arrow on a
  // string (act 8): he leans back off his aim and the tremble grows; click3 looses him, point first (act 6).
  // (The marks are the take's names: he begins to turn `sees` frames after the door lights and is on it by windUp, where the wind-up begins.)
  const answer = { aim: f(N.doorLit) + H.sees, turn: Math.max(1, f(N.windUp) - f(N.doorLit) - H.sees), draw: f(N.windUp) }
  return done(drawBack({ n, ...answer, click: f(N.click3), glass, eye, point: DOOR, from: five, after: rides }))
}
// The eye handed to the acts is the eye of the lens that draws the frame, on every frame: this sequence's lens cell, and where
// that cell gives nothing, the standing lens the scene then draws with. No other eye is made up here. A frame on which the cell gives nothing is a fault:
// `noLens` names them.
export const eyeAt = (at: At): V3 => { const e = (lens(at) ?? homePose(0)).eye; return [e[0], e[1], e[2]] }
export const noLens = (first: number, until: number): number[] => { const out: number[] = []; for (let n = first; n < until; n++) if (!lens({ n } as At)) out.push(n); return out }
export const cursor: Cursor = (at: At) => {
  const { seat, glass } = seatAt(at.n, eyeAt(at))
  return seatPose(seat, glass)
}
