// SCRATCH, UNREAD (order 715, December 4), imported by nothing, laid by nobody. It would replace src/scenes/pinball/kit/poses-2.ts, md5 96bde3fb59953a5c2f09530874eeaa29. ACTS 6 AND 7 AFTER PASS 6 (rulings T116 a, T123): the hold's first frames AND the built throw with the spread settle (Blow.build, Blow.past, builtThrow), Comer.build and past, hunting, ride's `soft`. New options only, no switch of their own; nothing calls them but hero-s04.a67.scratch.ts. Below this one line the file is byte for byte the scratch file of md5 b5fcfea97baf27dc8780c0144c805aea.
import { across, add, aimed, clamp, cross, dot, len, mixSeat, mul, ROOM, smooth, sub, swung, turned, unit, type Glass, type Seat, type V3 } from './seat'
import * as switches from '../switches'

// THE ARROW'S AIM in the pinball scene: where his tip points while he is carried in his glass ball. Acts 1, 2, 3, 6 and 7 of the director's brief.
// Each act is a plain function of the scene's frame `n` and of what the caller hands in on that frame; it keeps nothing from frame to frame, so any frame can be
// drawn alone, and `n` may be a fraction. Each returns a Seat (./seat): a turn and a place in the glass, never a size. `seatPose` of ./seat makes the pose his view draws.
//
// THE ONE TABLE OF NAMES (ruling R4): the moments these acts hang on. This file types no frame: the caller reads each from the take by its name there and hands in the number.
// Left: the word used in this file. Right: what it is in the scene, for the pinball builder's list of names.
export const MOMENTS = {
  catch: 'cupCatch (shot 1.1): the cup catches him',
  plate: 'lampPlate (shot 1.1): the Unemployment Office plate lights; his tip is on it, and from here it sweeps in one turn up the table',
  gold: "lampCorporate (shot 1.1): the gold of HQ lights where he already looks",
  launch: 'launch (shot 1.2): he is fired up the lane; point first until the thing he passes draws his tip',
  door: 'doorStrike to doorThrow (shot 1.3): the revolving door carries him; he strains inward at the lobby',
  pass: 'try2Pass (shot 2.4): he passes the right Office flipper; his tip swings back to it',
  click: 'click1 (shot 4.1): the click; from here he rides point first',
  mouth: "coilOut to signHit (shot 4.2): his point is held on the sign You're Fired",
  steel: 'steelHit.1 to steelHit.3 (shot 4.3): the blow of each steel ball'
} as const

// The ball as the path gives it (ballAt of ./path: balls of the table and balls a second, y down the page, z its foot) made the glass the acts take.
// `rate`: the share of full speed the clock runs at on this frame (rateAt), so a slowed frame has a slowed speed.
export const glassOf = (b: { x: number; y: number; z: number; vx: number; vy: number; vz: number; rate?: number }, fps = 60, ballPx = ROOM.ball): Glass => {
  const k = (ballPx * (b.rate ?? 1)) / fps
  return { at: [b.x * ballPx - 960, 540 - b.y * ballPx, b.z * ballPx + ballPx / 2], v: [b.vx * k, -b.vy * k, b.vz * k] }
}

// The lens on this frame: its eye, the stage's world. Every act takes it, so his face is turned to the viewer as far as his aim leaves it free.
export type Eye = V3

// How much of his length the lens is to see at the least, 0 to 1, when his aim runs at the lens or away from it.
export const SHOW = 0.6
const TAU = Math.PI * 2
// An ease that leaves slowly and arrives slowly, for a look that turns.
const ease = (t: number): number => smooth(clamp(t))
// An ease that leaves at once and arrives slowly, for a look that is thrown.
const out = (t: number): number => 1 - Math.pow(1 - clamp(t), 3)

// A MARK: from the frame `from` on his tip heads for the point `at` (the stage's world) and is on it `over` frames later (left out: 18).
export interface Mark { from: number; at: V3; over?: number }

// The slow life of a held look: a breath of a turn about his own face, so a still frame held long is not dead. `much` radians (left out: 0.012, under one degree).
const alive = (s: Seat, n: number, much: number): Seat => (much > 0 ? swung(s, s.face, much * (Math.sin((n * TAU) / 97) + 0.5 * Math.sin((n * TAU) / 41 + 1.3))) : s)

// HE HUNTS (ruling T116 a (2): "one fixed pose for seventeen frames in the fall: he is alive in it: his point hunts a few degrees and comes round to the
// flipper before he lands"): between the frames `from` and `until` his point goes a little to one side of his line and to the other, as one who looks
// for where he will land: a turn about his own face, `wide` radians to each side at its fullest (left out: 0.1, under six degrees), one whole look to
// both sides every `beat` frames (left out: 9, so the film's every second frame shows it move and no two pictures alike). It is nothing on `from` and
// on `until` and fullest between them, so what he does before and after is met without a step. A turn only; a plain function of the frame.
export function hunting(s: Seat, n: number, opts: { from: number; until: number; wide?: number; beat?: number }): Seat {
  const span = opts.until - opts.from
  if (!(span > 0) || n <= opts.from || n >= opts.until) return s
  const k = Math.sin((Math.PI * (n - opts.from)) / span)
  return swung(s, s.face, (opts.wide ?? 0.1) * k * Math.sin(((n - opts.from) * TAU) / Math.max(2, opts.beat ?? 9)))
}

// ACT 1, HIS WANT (shot 1.1; with the sign You're Fired as the one mark, shot 4.2's called shot): his tip goes from mark to mark and stays on the last one.
// Hands in: the frame, the ball, the lens's eye, the marks in order of `from` (the lamp banks up the table, then HQ's gold), and if wanted `rest`, the seat he has before the first mark
// (left out: he is on the first mark already). Comes back: his seat.
export function want(n: number, glass: Glass, eye: Eye, marks: readonly Mark[], opts: { rest?: Seat; show?: number; alive?: number } = {}): Seat {
  const show = opts.show ?? SHOW
  const first = marks[0]
  if (!first) return opts.rest ?? turned(glass.v, sub(eye, glass.at), show)
  let seat = opts.rest ?? aimed(glass, eye, first.at, show)
  for (const m of marks) {
    if (n < m.from) break
    seat = mixSeat(seat, aimed(glass, eye, m.at, show), ease((n - m.from) / Math.max(1, m.over ?? 18)))
  }
  return alive(seat, n, opts.alive ?? 0.012)
}

// ACT 1 as one held point: his tip on `at`, on every frame. For a caller that moves the point itself.
export const held = (n: number, glass: Glass, eye: Eye, at: V3, opts: { show?: number; alive?: number } = {}): Seat => alive(aimed(glass, eye, at, opts.show ?? SHOW), n, opts.alive ?? 0.012)

// ACT 6, POINT FIRST (shot 4.1 onward): he rides tip forward along his heading. `since`: the frame of the click; `from`: the seat he had before it; over `over` frames (left out: 8)
// he comes round from that seat to his heading. All three left out: he is point first on every frame. A ball that stands still has no heading: `or` is used (left out: up the table).
// `path` (the ball's middle at any frame, from the take): with it his heading is the way he has gone over the last `ease` frames (left out: 4), so a blow that turns the ball
// in one frame brings his tip round over those frames and not in one. Without it his heading is the ball's speed on this frame.
// `soft`: he comes round from `from` slow at both ends, at an even pace between (for a turn of half a round and more, under a blow that throws him the same
// way: fast off the mark it is a snap of one frame). Left out: fast off the mark and dead at the end.
export function ride(n: number, glass: Glass, eye: Eye, opts: { since?: number; from?: Seat; over?: number; or?: V3; show?: number; path?: (n: number) => V3; ease?: number; soft?: boolean } = {}): Seat {
  let way = glass.v
  if (opts.path) {
    // The way he has gone over the frames behind him, so a fast frame counts for more than a slow one (drawn back slowly in the cup and then fired, he is point first at once).
    // After a blow (`since`) he does not look back past it: the way he came INTO the blow is not his heading any more.
    const room = opts.since === undefined || n < opts.since ? Infinity : n - opts.since
    const steps = Math.min(Math.max(1, Math.round(opts.ease ?? 4)), room)
    const gone = steps >= 1 ? sub(opts.path(n), opts.path(n - steps)) : ([0, 0, 0] as V3)
    way = len(gone) > 0.5 ? gone : glass.v
  }
  if (len(way) <= 1e-3) way = opts.or ?? [0, 1, 0]
  const on = turned(way, sub(eye, glass.at), opts.show ?? SHOW)
  if (opts.since === undefined || !opts.from) return on
  return mixSeat(opts.from, on, (opts.soft ? ease : out)((n - opts.since) / Math.max(1, opts.over ?? 8)))
}

// ACT 2, THE SWING TO A THING HE PASSES (shot 1.2): his tip swings toward `thing` as he is carried by it, and trails it, because he looks from where he WAS `lag` frames ago.
// `path`: the ball's middle at any frame, from the take (this is how the act has a lag and still keeps no memory). `reach`: how near, in pixels, the thing must be to draw his tip at all;
// beyond it he rides as `else` says (left out: point first along his heading). `until`, `over`: the frame he lets go on and the frames he takes to. Comes back: his seat.
export function passing(n: number, glass: Glass, eye: Eye, thing: V3, path: (n: number) => V3, opts: { lag?: number; reach?: number; until?: number; over?: number; else?: Seat; show?: number } = {}): Seat {
  const lag = opts.lag ?? 9
  const reach = opts.reach ?? 900
  const show = opts.show ?? SHOW
  // Where he looks from: the weighted middle of where he was over the lag, so the swing has no corner in it.
  let from: V3 = [0, 0, 0]
  let sum = 0
  for (let i = 0; i <= 4; i++) {
    const w = 1 + Math.min(i, 4 - i)
    from = add(from, mul(path(n - lag * (0.5 + i / 4)), w))
    sum += w
  }
  from = mul(from, 1 / sum)
  const look = turned(sub(thing, from), sub(eye, glass.at), show)
  const base = opts.else ?? ride(n, glass, eye, { show })
  // He never points at a thing the viewer cannot see (ruling T38, point 1): `until` is the last frame the thing is whole in the picture, as the lens says it; from it
  // his tip lets go and is back on his way `over` frames later (left out: 6), whatever the distance.
  const hold = opts.until === undefined ? 1 : 1 - ease((n - opts.until) / Math.max(1, opts.over ?? 6))
  return mixSeat(base, look, hold * ease(1.6 * (1 - len(sub(thing, from)) / reach)))
}

// ACT 2 AGAIN, THE SWING BACK TO A THING HE KNOCKS IN PASSING (shot 2.4; rulings T19 and T33, point 5: the dead left Office flipper). From the frame `from` his point comes
// onto `thing` (ahead of him then), is on it at the frame `on` (the knock), and STAYS BACK ON IT as he is carried on and falls: his tip comes round behind him and holds
// there until the caller's cut. `thing`: its place, or its place by frame if it moves (a flipper's tip that is knocked). `path`: the ball's middle at any frame, from the take.
// `rest`: the seat he has before `from` (left out: point first). A thing he all but touches would whip his tip round in one or two frames as he goes by (a ball at full
// speed passes a thing half a ball off in under two frames); so he looks along the mean of the lines to the thing from where he is over `span` frames (left out: 6), half
// of them behind him and half ahead on the take's path: the half turn is spread over about that many frames, and on the knock's own frame his tip is square on the thing.
// No memory: every frame asks the path. `round`: which way round he comes from `rest`, 1 or -1, as in act 7 (left out: by the side the thing lies on at the knock).
export function swingBack(n: number, glass: Glass, eye: Eye, thing: V3 | ((n: number) => V3), path: (n: number) => V3, opts: { from: number; on: number; rest?: Seat; span?: number; show?: number; round?: 1 | -1 }): Seat {
  const show = opts.show ?? SHOW
  const half = Math.max(1, Math.round((opts.span ?? 6) / 2))
  const where = typeof thing === 'function' ? thing(n) : thing
  let way: V3 = [0, 0, 0]
  for (let i = -half; i <= half; i++) way = add(way, mul(unit(sub(where, path(n + i)), [0, 0, 0]), 1 + half - Math.abs(i)))
  if (len(way) < 1e-3) way = sub(where, glass.at)
  const look = turned(way, sub(eye, glass.at), show)
  const t = Math.min(1, Math.max(0, (n - opts.from) / Math.max(1, opts.on - opts.from)))
  if (t >= 1) return look
  // The turn is spread evenly over the frames it has (they are few). It goes the shorter way round, but ONE way on every frame: where the shorter way would change
  // sides from one frame to the next (the thing dead ahead of a tip that points dead behind: a wobble, SEEN by the sheet critic) the side is fixed.
  const rest = opts.rest ?? ride(n, glass, eye, { show })
  let sense = opts.round
  if (sense === undefined) {
    // Only where the thing is nearly dead behind his tip is the way round in doubt; there it is the side the thing lies on at the knock.
    const flat = across(look.tip, rest.face)
    const angle = Math.atan2(dot(cross(rest.tip, flat), rest.face), dot(rest.tip, flat))
    const side = across(sub(typeof thing === 'function' ? thing(opts.on) : thing, path(opts.on)), rest.face)
    const want = dot(cross(rest.tip, side), rest.face) >= 0 ? 1 : -1
    if (Math.abs(angle) > (TAU * 120) / 360 && Math.sign(angle) !== want) sense = want
  }
  return round(rest, look, (t + ease(t)) / 2, sense)
}

// A TREMBLE that changes no size: a small quick turn about his own face and a small quick shift in the glass. `much` 0 to 1.
// (His body's own tremble is not used: it takes room from the bore and his view would then draw him smaller.)
export function trembling(s: Seat, n: number, much: number): Seat {
  const k = clamp(much)
  if (k <= 0) return s
  const a = 0.045 * k * (Math.sin(n * 1.9) + 0.6 * Math.sin(n * 3.1 + 0.7))
  const side = cross(s.face, s.tip)
  const shift = add(s.shift, add(mul(side, 1.2 * k * Math.sin(n * 2.7 + 0.4)), mul(s.face, 1.5 * k * Math.sin(n * 2.3))))
  return { ...swung(s, s.face, a), shift }
}

// ACT 3, THE STRAIN (shot 1.3, the revolving door): his tip is held on `at` (the lobby) while he is carried the other way; he presses to the glass on that side and trembles.
// `load` 0 to 1: how hard he strains (the caller raises it as the door carries him out). `drag`: how far, in radians at full load, the carrying pulls his tip off the point
// before he wins it back (left out: 0.1); it follows the ball's own speed across his aim, so it is the door that pulls and not a clock. Comes back: his seat.
export function strain(n: number, glass: Glass, eye: Eye, at: V3, load: number, opts: { drag?: number; show?: number } = {}): Seat {
  const k = clamp(load)
  let s = aimed(glass, eye, at, opts.show ?? SHOW)
  // The carrying, seen across his aim: it turns his tip a little the way he is carried.
  const pull = across(across(glass.v, s.tip), s.face)
  const turn = clamp(len(pull) / 12) * (opts.drag ?? 0.1) * k * (dot(cross(s.tip, pull), s.face) >= 0 ? 1 : -1)
  s = swung(s, s.face, turn * (0.6 + 0.4 * Math.sin((n * TAU) / 23)))
  // He presses toward what he wants: forward along his tip as far as the glass lets him, and toward the lens's side of the bore.
  s = { ...s, shift: add(mul(s.tip, (ROOM.bore - ROOM.reach) * k), mul(s.face, 2 * k)) }
  return trembling(s, n, k)
}

// A BLOW: at the frame `n` something struck him and drove him along `way` (the stage's world, any length); `hard` 0 to 1.
// `turn`: which way round it throws his tip as the lens sees it, 1 or -1 (left out: one way, then the other, by the blow's number).
// `hold` (one blow's own, where a ruling gives it: T97 b, the leaf's two thumps): the frames after this blow's own on which its throw is held, in place of the
// caller's `hold` for every blow; 1 is the blow's frame and the next.
// `build` (ruling T116 a (1): "the blow throws his point about 90 degrees in ONE frame, then drifts: it is thrown over two film pictures and overshoots
// once before it settles, so the blow is read on him and not as a cut of his pose"; the film shows every second frame of the scene): the frames after
// this blow's own on which its throw is at its fullest (2: struck on the blow's frame, half thrown; fully thrown two frames later, the film's next
// picture). The throw is still held, dying, on the frames of `hold` (the law of every blow), then he swings back THROUGH his line once, `past` of the
// throw to the other side (left out: 0.18), and is still on his line `ring` frames after the hold, for good. Left out: the shapes above.
export interface Blow { n: number; way: V3; hard?: number; turn?: 1 | -1; hold?: number; build?: number; past?: number }
// The share of a built throw's ring in which he swings back from the hold to the far side of his line; the rest brings him home.
const BACK = 0.625
// How much of a built throw is in him `t` frames after the blow: up to 1 on `build`, held to `hold`, back through nothing once and still at `hold + ring`.
export const builtThrow = (t: number, build: number, hold: number, ring: number, past = 0.18): number => {
  if (t < 0) return 0
  const b = Math.max(1, build), h = Math.max(b, hold), r = Math.max(2, ring)
  if (t <= b) return Math.sin(((t + 1) / (b + 1)) * (TAU / 4))
  // Held, dying: four fifths of the throw is still in him on the last held frame.
  const held = 0.8
  if (t <= h) return 1 - (1 - held) * ((t - b) / Math.max(1, h - b))
  const u = (t - h) / r
  if (u >= 1) return 0
  // THE SETTLE IS SPREAD (ruling T123, the critic: "the settle is one jump", "his point snapping back"; "the settle is spread over four frames or more,
  // no snap in one"): from the last held frame he comes back by an even swing, slow off the hold, quickest through his line, slow onto the far side: over
  // `BACK` of the ring to `past` on the other side of his line, once; then as gently home onto his line over the rest, dead on it at the end (no second swing).
  const far = -clamp(past), half = (x: number): number => (1 - Math.cos(Math.PI * clamp(x))) / 2
  return u <= BACK ? held + (far - held) * half(u / BACK) : far * (1 - half((u - BACK) / (1 - BACK)))
}

// KNOCKED OFF LINE: the seat `s` after every blow up to this frame. Each throws him to the far wall of the glass along `way` and spins his tip off its line; he swings back
// and is still again `ring` frames later (left out: 14). A sum over the blows already struck, so any frame can be drawn alone.
// `hold` (the law for every blow, ruling T48 point 6 made exact: "his answer holds on the name's frame and the THREE after it, dying"): the frames after the blow's own
// on which his throw is still held before he swings back (left out: none, the old shape). With it he is thrown seven tenths on the blow's frame, fully on the next,
// and is still half thrown on the last held frame; then he swings back through his line and is still `ring` frames after that.
export function knocked(s: Seat, n: number, blows: readonly Blow[], opts: { ring?: number; swing?: number; hold?: number } = {}): Seat {
  const ring = Math.max(1, opts.ring ?? 14)
  const most = opts.swing ?? 0.95
  const all = opts.hold === undefined ? undefined : Math.max(2, opts.hold)
  let seat = s
  let shift: V3 = [0, 0, 0]
  blows.forEach((b, i) => {
    const t = n - b.n
    const hold = b.hold !== undefined ? Math.max(1, b.hold) : all
    if (t < 0 || t > ring * 2.5 + (hold ?? 0)) return
    const hard = clamp(b.hard ?? 1)
    const way = unit(b.way, [0, -1, 0])
    if (b.build !== undefined) {
      // A BUILT THROW (T116 a (1)): one number for his turn and his press to the glass; the press never goes to the other side of the glass.
      const k = builtThrow(t, b.build, hold ?? b.build + 1, ring, b.past)
      seat = swung(seat, seat.face, (b.turn ?? (i % 2 === 0 ? 1 : -1)) * most * hard * k)
      shift = add(shift, mul(way, 9 * hard * Math.max(0, k)))
      return
    }
    // Struck on the frame of the blow, full a frame later, then dying away.
    const die = hold === undefined ? Math.min(1, (t + 1) / 2) * Math.exp((-3 * t) / ring) : t <= hold ? Math.min(1, 0.7 + 0.3 * t) * (1 - (hold > 1 ? 0.5 * Math.max(0, (t - 1) / (hold - 1)) : 0)) : 0.5 * Math.exp((-3 * (t - hold)) / ring)
    const swing = hold === undefined ? Math.cos((t * TAU) / (ring * 1.4)) : t <= hold ? 1 : Math.cos(((t - hold) * TAU) / (ring * 1.4))
    // Which way round his tip is thrown, as the lens sees it: as the caller says, or one way and then the other by the blow's number. It hangs on nothing of
    // the frame, so a blow turns him the same way on every frame it rings.
    const sign = b.turn ?? (i % 2 === 0 ? 1 : -1)
    seat = swung(seat, seat.face, sign * most * hard * die * swing)
    shift = add(shift, mul(way, 9 * hard * die))
  })
  return { ...seat, shift: add(seat.shift, shift) }
}

// PINNED UNDER THE FIREHOUSE'S DOOR (shot 3.1, the hold; ruling T41 d): the leaf has come down on the back of his crown and holds him; on each thump it lifts and hammers
// down on him, harder each time. He fights it: his tip is on the leaf's foot (`at`: the thing that holds him), he rocks from one side to the other between two blows,
// wider and trembling more as the hold goes on, and every blow throws his tip off the leaf the other way; he works it back on. Turns, a press to the glass and the
// tremble only: the door stops on him, he does not give. `from`: the frame the leaf lands on him (a blow too). `thumps`: the frames of the blows after it, in order.
// `until`: the frame the last blow squeezes him out (the caller's act takes over there). `rock`: the rock's width at its fullest, radians (left out: 0.45, about 26
// degrees to each side). `swing`: how far the hardest blow throws his tip, radians (left out: 2.4; the leaf's landing is 0.78 of it). Comes back: his seat. No frame of the hold is like another.
// `before` and `over`: the seat he had on the frame before the leaf landed, and the frames over which his point comes round from it onto the leaf (left out: none). It
// is the turn UNDER the blows: the leaf's landing still throws him on its own frame, from where he was.
// `into` (ruling T59 f: on houseSlam he runs into the Student Loans plate at full speed and the leaf lands on his crown on the same frame; "his answer is to BOTH"): the
// way he was going when the plate stopped him, in the stage's world (any length; left out: no plate, the leaf alone). With it the landing is the hardest blow of the
// hold and throws him two ways at once: ON, against the glass on the plate's side (he goes on when his glass is stopped), and off the leaf as before.
// Every blow's throw holds on its own frame and the three after it, dying (the law for every blow of the scene), then he works his tip back on.
// `struck` (ruling T70: he strikes the plate on houseSlam; the leaf is seen falling and lands on houseLeaf, some frames after): the frame of the plate's blow where it
// comes before the landing `from`. Then the plate's blow is a blow of its own, the hardest, and the landing is the leaf's alone; both throw his point down. Left
// out, or the landing's own frame: the two are one blow.
// BETWEEN THE BLOWS (ruling T75 a): his point is straight UP against the leaf's foot as the leaf lifts, and SHAKES with the strain; see `shake` below.
export function pinned(n: number, glass: Glass, eye: Eye, at: V3, thumps: readonly number[], opts: { from: number; until: number; rock?: number; swing?: number; show?: number; before?: Seat; over?: number; into?: V3; struck?: number; shake?: number; quick?: readonly number[]; shove?: number }): Seat {
  // The frame his hold begins: the plate's blow where it comes before the leaf's landing, else the landing.
  const start = opts.into && opts.struck !== undefined ? Math.min(opts.struck, opts.from) : opts.from
  const beats = [opts.from, ...thumps, opts.until]
  const k = clamp((n - start) / Math.max(1, opts.until - start))
  const load = 0.45 + 0.55 * k
  let seat = strain(n, glass, eye, at, load, { show: opts.show })
  // His point on the leaf's foot and nothing else in it (no rock, no blow): what he is brought to where the fight starts at once, below.
  const foot = seat
  // Which stretch between two blows this frame lies in, and how far through it.
  let i = 0
  while (i < beats.length - 2 && n >= beats[i + 1]!) i++
  const t = clamp((n - beats[i]!) / Math.max(1, beats[i + 1]! - beats[i]!))
  // The frames since the leaf's last blow, and how far its throw has let him go (0 while it is held, 1 from the fourth frame after it: the blows of the true
  // firehouse come 6 and 8 frames apart, so a lift has two or four frames to strain in and none to come back slowly).
  let lift = 0
  while (lift < thumps.length && n >= thumps[lift]!) lift++
  const since = n - beats[lift]!
  // How long this blow's throw is held: three frames after its own, the law; one after its own under the leaf's quick blows (ruling T97 b).
  const quick = quickOf(thumps, opts.quick)
  const kept = quick.includes(beats[lift]!) ? QUICK : HELD
  const letGo = n >= opts.from && n < opts.until ? clamp(since - kept) : 0
  // The rock: out to one side and back onto the leaf between two blows, the other side in the next stretch. It is under the blow's throw only: once the throw
  // has let him go his point is on the leaf's foot, straight up against it (ruling T75 a), and shakes there.
  const side = i % 2 === 0 ? 1 : -1
  if (n >= opts.from) seat = swung(seat, seat.face, side * (opts.rock ?? 0.45) * load * Math.sin(Math.PI * t) * (1 - letGo))
  // The blows: the leaf's landing and every thump after it, each harder, each against the side he rocks to next (so the blow turns him about).
  if (opts.before && opts.over && n - start + 1 < opts.over + 1) seat = mixSeat(opts.before, seat, ease((n - start + 1) / (opts.over + 1)))
  let blows = leafBlows(glass, at, thumps, opts.from, opts.into, start).map((b): Blow => (quick.includes(b.n) ? { ...b, hold: QUICK } : b))
  // PRESSED DOWN BY THE LEAF (T59 f): where the plate stops him, the plate's blow and the leaf's landing throw his point DOWN, toward the floor, as the lens sees
  // it (he came in point first along his way; the leaf lands on his crown); every blow after the landing throws him the other way round than the one before.
  if (opts.into) {
    const f = unit(sub(eye, glass.at), [0, -1, 0]), v = unit(opts.into, [0, -1, 0])
    const down: 1 | -1 = f[0] * v[1] - f[1] * v[0] > 0 ? -1 : 1
    const plate = blows.length - 1 - thumps.length // 1 where the plate's blow stands alone before the landing, else 0
    blows = blows.map((b, j) => ({ ...b, turn: (j < plate || (j - plate) % 2 === 0 ? down : -down) as 1 | -1 }))
  }
  // A blow is held three frames after its own, then rings out (over five frames or what is left of the first stretch between two blows, the longer; what is left of
  // it past the hold is taken out below, so he is back on the leaf before the next).
  const gap = Math.max(4, (beats[1] ?? opts.until) - opts.from)
  const onLeaf = seat
  seat = knocked(seat, n, blows, { ring: Math.max(5, gap - HELD - 1), swing: opts.swing ?? 2.4, hold: HELD })
  // Once the throw has let him go he is back ON the leaf's foot, not ringing about it: he drives up against it within one frame of the hold's end.
  if (n >= opts.from && n < opts.until && since > kept) seat = mixSeat(seat, onLeaf, ease(since - kept))
  // THE SHAKE OF THE STRAIN (ruling T75 a: "his point goes UP against the leaf as it lifts, as it does now, and SHAKES with the strain, harder on each lift; no
  // two frames of a lift alike"). From the frame a blow's throw lets him go until the next blow his point shakes about the leaf's foot: to one side and to the
  // other on every second frame (the film shows every other frame of the scene: each of its pictures has him on the other side), never twice as far, wider through
  // the lift and wider on each lift than on the one before. A turn only. `shake`: how far, in radians, on the first lift (left out: 0.26, about 15 degrees to a side at the lift's end; half as far again on each lift after).
  if (letGo > 0) {
    const wide = Math.min(0.55, (opts.shake ?? 0.26) * (1 + 0.5 * lift)) * (0.6 + 0.4 * clamp(since / Math.max(1, beats[lift + 1]! - beats[lift]!)))
    // Four frames to a shake: far out to one side, a little past the leaf's foot, far out to the other, a little past it again. On the film's own frames (every
    // other one of the scene's) he is far out on the other side in each picture; the width wavers so that no shake is the one before it.
    // (A frame may be asked between two whole frames: the shake then lies between the two, straight.)
    // (How far past the leaf's foot: further through the lift, so that no two frames of a long lift are alike.)
    const past = 0.25 + 0.35 * clamp(since / Math.max(1, beats[lift + 1]! - beats[lift]!))
    const SHAKE = [1, -past, -1, past], whole = Math.floor(n), part = n - whole
    const beat = (SHAKE[((whole % 4) + 4) % 4]! * (1 - part) + SHAKE[(((whole + 1) % 4) + 4) % 4]! * part) * (0.97 + 0.03 * Math.sin(n * 1.3 + 0.5))
    // Which side first: the side the blow threw him to, on the first of the film's own frames (the scene's even ones) after the hold; so he comes back from
    // the throw onto the leaf without crossing it, and the film's next picture has him across it.
    const first = 2 * Math.ceil((beats[lift]! + kept + 1) / 2)
    const thrown = blows[blows.length - 1 - thumps.length + lift]?.turn ?? 1
    const side0 = SHAKE[((first % 4) + 4) % 4]! > 0 ? thrown : -thrown
    // UNDER A SHOVE (ruling T112 a; `shove`: the pixels handed to `pinnedJolt`, left out or 0: none, the shake as it was): as he heaves his glass up against the
    // leaf his point stops scraping from side to side under it and drives UP into its foot. A turn only.
    // (Ruling T112 j, the critic: "one upright pose six frames, twice": under a shove he is not upright from its first frame. He comes up INTO it from the side
    // the blow threw him to: his point 0.8 of a radian, about 46 degrees, off the leaf's foot where the shove begins, and round onto it by even steps, frame
    // by frame, as the shove goes up (the rise is fast at first and slows; his point comes round evenly, so it is still turning when the rise has slowed): each
    // of the film's pictures of a shove has his point at another angle, the last straight up under the leaf as it comes down.)
    const gone = shoving(opts.shove) ? shoveGone(n, thumps, { from: opts.from, quick: opts.quick }) : 0
    // (Under a shove there is no shake on that turn: it undid the turn in every other picture of the film. He is one steady heave.)
    const heave = shoving(opts.shove) ? 0 : 1
    seat = swung(seat, seat.face, wide * letGo * beat * side0 * heave + (shoving(opts.shove) ? LEAN_IN * thrown * (1 - gone) * letGo : 0))
  }
  // THE FIGHT STARTS AT ONCE (the director, 10:05 AM MT December 4, on the critic's read of the hold: "on the hold's first seven frames his point tumbles";
  // "after the slam his point is steady and UP into the leaf within three frames, so the fight starts at once; no tumble after that inside the hold"). Under a
  // shove, from the leaf's landing `from` to the frame before its first blow, the landing does not throw his point about: it is UP into the leaf's foot as the
  // leaf lands on him and stays there. Not one upright pose (T112 j): on the landing's frame it is `MEET` off the foot, on the side the blow threw him to, and
  // comes onto it by even steps, straight under it on the frame before the first blow (the top of his first shove), so each of the film's pictures of the
  // stretch has it at another angle. A turn only: his place in the glass under the landing is what it was. Without a shove handed in, or with its switch off,
  // nothing here is done. (The plate's blow before the landing is as it was: it throws his point down on its own frame and the next.)
  const first = thumps[0] ?? opts.until
  if (shoving(opts.shove) && n >= opts.from && n < first) {
    const thrown = blows[blows.length - 1 - thumps.length]?.turn ?? 1
    seat = { ...swung(foot, foot.face, MEET * thrown * (1 - clamp((n - opts.from) / Math.max(1, first - 1 - opts.from)))), shift: seat.shift }
  }
  return seat
}
// How far off the leaf's foot his point stands on the frame the leaf lands on him, under a shove, radians (about 29 degrees: the film's three pictures of
// the stretch are then 11 degrees and over apart).
const MEET = 0.5
// How far off the leaf's foot his point stands as a shove begins, radians (ruling T112 j).
const LEAN_IN = 0.8
// The frames after a blow's own on which his answer to it is still in the picture (the film shows every other frame of the scene: two of its pictures carry it).
const HELD = 3
// THE LEAF'S QUICK BLOWS (ruling T97 b: "for houseThump.1 and houseThump.2 ONLY the throw of his point under the leaf's blow is held TWO frames (one film picture),
// not four. Every other blow of the scene keeps four"): the frames after such a blow's own on which its throw is held, and which blows they are: those the caller
// names (`quick`), or, left out, every thump handed in but the last (the last is the blow that squeezes him out; the plate's blow and the leaf's landing keep four).
// So a lift of eight frames has six to strain in: three of the film's pictures, his point across the leaf in each.
const QUICK = 1
const quickOf = (thumps: readonly number[], quick?: readonly number[]): readonly number[] => quick ?? thumps.slice(0, -1)

// The leaf's blows on him: its landing and every thump after it. The leaf's landing is a hard blow already (0.78 of the hardest); each after it is harder, the last the
// hardest. Each drives him from the leaf's foot toward his middle and throws his tip the other way round than the one before.
// `into`: the way he ran into the plate on the landing's frame. Then the landing is two blows in one (the plate's and the leaf's): the hardest, and it throws him on
// along his way as much as off the leaf.
// `struck`: the frame of the plate's blow where it comes BEFORE the leaf's landing (ruling T70: he strikes the plate on houseSlam, the leaf is seen falling and lands
// on houseLeaf). Then the plate's blow stands alone, first in the list, the hardest, along his way; the landing is the leaf's alone. Left out, or on the landing's
// own frame: the two are one blow, as before.
const leafBlows = (glass: Glass, at: V3, thumps: readonly number[], from: number, into?: V3, struck?: number): Blow[] => {
  const way = sub(glass.at, at)
  const apart = into !== undefined && struck !== undefined && struck < from
  const leaf = [from, ...thumps].map((b, j): Blow => {
    const first = j === 0 && into !== undefined && !apart
    return { n: b, way: first ? add(unit(into!, [0, -1, 0]), mul(unit(way, [0, -1, 0]), 0.6)) : way, hard: first ? 1 : 0.78 + 0.22 * (j / Math.max(1, thumps.length)), turn: j % 2 === 0 ? -1 : 1 }
  })
  return apart ? [{ n: struck!, way: into!, hard: 1, turn: -1 }, ...leaf] : leaf
}

// THE JOLT OF HIS GLASS UNDER A BLOW (ruling T59 c: "he answers each blow on its own frame and the next: his glass jolts, his arrow jumps"): how far his glass is driven
// off the place the take gives it on this frame, in the stage's world, pixels. Full on the blow's own frame and still near half on the third frame after it, dying (the
// law for every blow: the name's frame and the three after), then back to the take's place by `ring` frames after the blow (left out: 7). It goes ALONG THE FLOOR: the way the blow drives him with what points into
// the floor taken out, and half as far to one side, the other side on the next blow. `far`: how far the hardest blow drives it (left out: 0.12 of his ball, about 12
// pixels of the stage). The CALLER adds it to the glass's place for his ball and for his act alike; the take's path is not changed. Nothing is scaled.
export function jolt(n: number, blows: readonly Blow[], opts: { far?: number; ring?: number } = {}): V3 {
  const far = opts.far ?? 0.12 * ROOM.ball
  const ring = Math.max(HELD + 1, opts.ring ?? 7)
  let off: V3 = [0, 0, 0]
  blows.forEach((b, i) => {
    const t = n - b.n
    // Back on the take's place on the frame before the next blow (ruling T64 a), where the blows leave room for the three held frames.
    const r = ringTo(ring, b.n, blows)
    if (t < 0 || t >= r) return
    const flat = unit([b.way[0], b.way[1], 0], [0, -1, 0])
    const side: V3 = [-flat[1], flat[0], 0]
    const sign = b.turn ?? (i % 2 === 0 ? 1 : -1)
    const k = t <= HELD ? 1 - (0.55 * t) / HELD : 0.45 * (1 - ease((t - HELD) / Math.max(1, r - HELD)))
    off = add(off, mul(add(flat, mul(side, 0.5 * sign)), far * clamp(b.hard ?? 1) * k))
  })
  return off
}
// The frames a jolt lasts: `ring`, cut so that it is over on the frame before the next blow after `from`, but never under the blow's own frame and the three after.
const ringTo = (ring: number, from: number, blows: readonly { n: number }[]): number => {
  const next = Math.min(...blows.filter((x) => x.n > from).map((x) => x.n), Infinity)
  return Math.max(HELD + 1, Math.min(ring, next - from - 1))
}
/** The jolt of his glass under the firehouse's leaf: `jolt` for the blows of `pinned` (the same frames, the same hardness). Add it to the glass's place. */
// `into` (ruling T59 f): the way he ran into the Student Loans plate on the landing's frame. With it the landing's jolt is to BOTH: under the leaf as every blow, and
// OFF THE PLATE: on the landing's own frame his glass is on the plate (the blow), on the next it has sprung back from it the way it came, as far as the hardest
// blow drives it, and it is back against the plate by `ring` frames after. It never goes INTO the plate.
// THE ONE LEAVE (ruling T64 a): the take's place is his place wherever he moves; only while the take holds him AT REST, pinned, may his glass be jolted off it, by
// under a fifth of his ball, dying, back on the take's place before the next blow, never into the plate or the leaf, behind its own switch (`holdJolt` in the
// scene's switches; off: nothing, the take's place alone). `until`: the frame the take moves him again (houseOut): no blow on it or after it jolts him and nothing
// is added from it on (left out: every blow handed in counts).
// `struck` (ruling T70): the frame of the plate's blow where it comes before the leaf's landing; the spring back off the plate starts there (left out: on `from`).
// THE LEAF'S LANDING (ruling T75 b: "on leafLand (the take names it houseLeaf) HE GIVES: he is driven down a tenth of his width and comes back"): on `from` his glass is driven a tenth of his
// ball straight away from the leaf's foot along the floor (`give`, left out: 0.1 of his ball; no part to the side), still near half of it on the third frame
// after, back on the take's place by `ring` frames after. Into the floor it cannot go: the way has what points into the floor taken out.
export const pinnedJolt = (n: number, glass: Glass, at: V3, thumps: readonly number[], opts: { from: number; struck?: number; until?: number; far?: number; ring?: number; into?: V3; give?: number; push?: number; quick?: readonly number[]; shove?: number }): V3 => {
  // The rock and the shove between the blows (each behind its own switch, each nothing unless handed in). UNDER A SHOVE (ruling T112 j, 7:55 AM MT December 4:
  // "between the blows nothing moves but his shove and the leaf; the jolt and rock keep to the blows' frames"): the rock is not added, and the blow's jolt is
  // home on the fourth frame after its blow, so that what is seen between two blows is his heave and nothing beside it.
  const heaving = shoving(opts.shove)
  const rock = heaving ? pinnedShove(n, glass, at, thumps, opts) : pinnedRock(n, glass, at, thumps, opts)
  if ((switches as Record<string, unknown>).holdJolt === false) return rock
  const start = opts.into && opts.struck !== undefined ? Math.min(opts.struck, opts.from) : opts.from
  if (n < start || (opts.until !== undefined && n >= opts.until)) return [0, 0, 0]
  const ring = heaving ? HELD + 1 : Math.max(HELD + 1, opts.ring ?? 7)
  const dying = (t: number, last: number, r: number): number => (t <= HELD ? 1 - ((1 - last) * t) / HELD : last * (1 - ease((t - HELD) / Math.max(1, r - HELD))))
  // The thumps after the landing, as every blow; the landing itself is the give.
  let blows = leafBlows(glass, at, thumps, opts.from).filter((b) => b.n > opts.from && (opts.until === undefined || b.n < opts.until))
  const on = opts.into ? unit([opts.into[0], opts.into[1], 0], [0, -1, 0]) : undefined
  // The sideways part of every jolt goes AWAY from the plate, never toward it.
  if (on) blows = blows.map((b) => {
    const flat = unit([b.way[0], b.way[1], 0], [0, -1, 0])
    return { ...b, turn: (-flat[1] * on[0] + flat[0] * on[1] < 0 ? 1 : -1) as 1 | -1 }
  })
  let off = add(jolt(n, blows, { far: opts.far, ring: heaving ? HELD + 1 : opts.ring }), rock)
  // The give is over on the frame before the first thump, where the thump leaves room for the landing's own frame and the three after.
  const land = n - opts.from, landRing = ringTo(ring, opts.from, blows)
  if (land >= 0 && land < landRing) {
    const away = sub(glass.at, at)
    off = add(off, mul(unit([away[0], away[1], 0], [0, -1, 0]), (opts.give ?? 0.1 * ROOM.ball) * dying(land, 0.45, landRing)))
  }
  if (!on) return off
  // The spring back off the plate: where the leaf lands some frames after the plate's blow it is over on the frame after the landing.
  const t = n - start, plateRing = start < opts.from ? Math.max(HELD + 1, Math.min(ring, opts.from - start + 1)) : ring
  if (t >= 1 && t < plateRing) off = add(off, mul(on, -(opts.far ?? 0.12 * ROOM.ball) * (t <= HELD ? 1 - (0.5 * (t - 1)) / (HELD - 1) : 0.5 * (1 - ease((t - HELD) / Math.max(1, plateRing - HELD))))))
  // Never into the plate: whatever of it is left along his way is taken out.
  const along = dot(off, on)
  return along > 0 ? sub(off, mul(on, along)) : off
}

// THE ROCK OF HIS GLASS BETWEEN THE LEAF'S BLOWS (ruling T97 c, T64 a widened for this place only: "between the leaf's blows his GLASS rocks with each push, at
// most 4 pixels, away from the leaf and off the plate, never into either, and it is back on the take's place on the frame before each blow. Each lift pushes
// harder than the last (2, 3, 4 pixels as an aim). It is off unless pin_s03 hands it in ... It has a switch of its own"): how far his glass is off the take's place
// on this frame, the stage's world, pixels. `push`: the pixels of the LAST lift's push (left out or 0: no rock; never over 4, whatever is handed in); the lifts
// before it push less by even steps (with three lifts and 4 handed in: 2, 3, 4). It is in step with the shake of his point (`pinned`): out on the film's first
// picture of the strain, home on its next, out again; nothing while a blow's throw is held; home on the frame before each blow. Along the floor, half away from
// the leaf's foot and half off the plate (with no plate handed in: away from the leaf alone). Its own switch: `holdRock` in the scene's switches (off: none).
// `pinnedJolt` adds it; the caller hands `push` in only on frames where the leaf is SEEN on him.
export const pinnedRock = (n: number, glass: Glass, at: V3, thumps: readonly number[], opts: { from: number; until?: number; into?: V3; push?: number; quick?: readonly number[] }): V3 => {
  const push = Math.min(4, Math.max(0, opts.push ?? 0))
  if (push === 0 || (switches as Record<string, unknown>).holdRock === false) return [0, 0, 0]
  const beats = [opts.from, ...thumps]
  const last = beats[beats.length - 1]!
  if (n < opts.from || n >= last || (opts.until !== undefined && n >= opts.until)) return [0, 0, 0]
  let lift = 0
  while (lift < beats.length - 2 && n >= beats[lift + 1]!) lift++
  const lifts = beats.length - 1
  const kept = quickOf(thumps, opts.quick).includes(beats[lift]!) ? QUICK : HELD
  const first = 2 * Math.ceil((beats[lift]! + kept + 1) / 2)
  const next = beats[lift + 1]!
  // Out on `first` (the film's first picture of the strain), home two frames later, out again; coming in as the throw lets him go and home by the frame before the blow.
  const k = (0.5 + 0.5 * Math.cos((Math.PI * (n - first)) / 2)) * clamp(n - beats[lift]! - kept) * clamp(next - 1 - n)
  const away = sub(glass.at, at)
  const leaf = unit([away[0], away[1], 0], [0, -1, 0])
  const plate = opts.into ? mul(unit([opts.into[0], opts.into[1], 0], [0, -1, 0]), -1) : leaf
  return mul(unit(add(leaf, plate), leaf), ((push * (lift + 2)) / (lifts + 1)) * k)
}

// THE SHOVE AGAINST THE LEAF BETWEEN ITS BLOWS (ruling T112 a, 7:11 AM MT December 4: "between the blows he keeps one place, a ball at rest under a shutter; the
// leaf lies on his crown like a lintel, nothing is seen to press. ASKED AND TAKEN: he works against the leaf between the blows and the leaf is seen to press. He is
// not stretched, squashed or scaled. Free means: he shoves up against the leaf and is driven back a little further each time, he turns and scrapes under it, dust
// and sparks at the place where leaf and crown meet, the leaf gives and comes down again"). ONE NUMBER FOR THREE HANDS (pin_s03's ask, 7:20): how far through a
// shove he is on this frame, 0 at rest to 1 at its top. His glass (`pinnedShove`), his point (`pinned`), the leaf that gives and the dust where leaf and crown
// meet (sequence 3 and the parts) all read it.
// A shove fills the stretch between two blows: it begins when the blow's throw lets him go (the frame after the last held one: three after the blow's own, the
// law; one after it under the leaf's quick blows, ruling T97 b, the same count as `pinned`), goes up fast and slows as the leaf's weight tells (a quarter of the
// way on the first frame of six, seven tenths on the third, the top on the last; the last shove of several otherwise, see below), and its TOP is the frame
// before the next blow: the leaf comes down from there.
// 0 on every blow's own frame and on every frame its throw is held; 0 before the leaf's landing `from` and from the last blow handed in on (the take moves him).
// `thumps`: the frames of the blows after the landing, in order, as `pinned` takes them. A plain count of the frame: any frame alone.
export const shoveAt = (n: number, thumps: readonly number[], opts: { from: number; until?: number; quick?: readonly number[] }): number => {
  const beats = [opts.from, ...thumps]
  const last = beats[beats.length - 1]!
  if (n < opts.from || n >= last || (opts.until !== undefined && n >= opts.until)) return 0
  const u = shoveGone(n, thumps, opts)
  if (u <= 0) return 0
  // THE LAST SHOVE IS NOT LIKE THE ONE BEFORE IT (ruling T112 n: "thumps 2 and 3 not alike"; and two shoves of one shape, their blows eight frames apart,
  // stand at the same height in two pictures six frames apart): where there are two shoves or more the last begins SLOWLY, he gathers himself under the
  // heavier leaf, and goes up through its middle (a fourteenth of the way on the first frame of six, a half on the third, the top on the last).
  const lift = liftOf(n, beats)
  return beats.length > 2 && lift === beats.length - 2 ? u * u * (3 - 2 * u) : Math.sin((Math.PI / 2) * u)
}
// How far through its frames a shove is, 0 to 1 by even steps (0: no shove on this frame).
const shoveGone = (n: number, thumps: readonly number[], opts: { from: number; until?: number; quick?: readonly number[] }): number => {
  const beats = [opts.from, ...thumps]
  const last = beats[beats.length - 1]!
  if (n < opts.from || n >= last || (opts.until !== undefined && n >= opts.until)) return 0
  const lift = liftOf(n, beats)
  const kept = quickOf(thumps, opts.quick).includes(beats[lift]!) ? QUICK : HELD
  const room = beats[lift + 1]! - 1 - (beats[lift]! + kept)
  if (room < 1) return 0
  return clamp((n - beats[lift]! - kept) / room)
}
// Which stretch between two blows a frame lies in (0: after the landing), and whether a shove is handed in at all (and its own switch is not off).
const liftOf = (n: number, beats: readonly number[]): number => { let lift = 0; while (lift < beats.length - 2 && n >= beats[lift + 1]!) lift++; return lift }
const shoving = (shove?: number): boolean => (shove ?? 0) > 0 && (switches as Record<string, unknown>).holdShove !== false
/** The most a shove lifts his glass, whatever is handed in: 0.18 of his ball (with the jolt it stays under a fifth, the measure of ruling T64 a). */
export const SHOVE_MOST = 0.18 * ROOM.ball
// How high a shove gets, as a share of the last one's top: even steps from three fifths on the first to the whole on the last (three shoves: 0.6, 0.8, 1). Ruling
// T112 j: "the rise is what it must be for the eye to read it: a tenth of his height and over": with the most handed in the first top is 0.108 of his ball.
const topOf = (lift: number, shoves: number): number => (shoves < 2 ? 1 : 0.6 + (0.4 * lift) / (shoves - 1))
/** THE LEAF GIVES BY THIS (ruling T112 a): the pixels his crown stands above its place on the take on this frame, the stage's world: what the leaf's foot is
 *  raised by on the same frame, so that it stays on him. The same `thumps`, `from`, `until`, `shove` and `quick` as `pinnedShove`; no glass is needed. */
export const shoveRise = (n: number, thumps: readonly number[], opts: { from: number; until?: number; shove?: number; quick?: readonly number[] }): number => {
  if (!shoving(opts.shove)) return 0
  const beats = [opts.from, ...thumps]
  return Math.min(SHOVE_MOST, opts.shove!) * topOf(liftOf(n, beats), beats.length - 1) * shoveAt(n, thumps, opts)
}
// HIS GLASS UNDER THE SHOVE (ruling T112 a): how far his glass is off the take's place on this frame, the stage's world, pixels. STRAIGHT UP off the floor against
// the leaf's foot (the leaf lies on his crown: up is the one way that is against it and that a lens in front of the mouth sees), and a quarter as far ALONG the
// leaf's foot, off the plate (he scrapes under it; with no plate handed in: one way, then the other, by the lift). Never down into the floor, never toward the
// plate, and into the leaf only as far as the leaf GIVES: the caller's leaf is raised by this offset's own rise (its third number) on the same frame, so its foot
// stays on his crown; a caller whose leaf does not give does not hand `shove` in.
// `shove`: the pixels the LAST shove lifts him at its top (left out or 0: none; never over `SHOVE_MOST`); the shoves before it lift less by even steps (three
// shoves: three fifths, four fifths, the whole of it): each time he gets it higher, and each time the leaf comes down on him from higher and harder. Its own
// switch: `holdShove` in the scene's switches (off: none; a scene without the word has it on). `pinnedJolt` adds it; nothing is scaled, his glass is moved whole.
export const pinnedShove = (n: number, glass: Glass, at: V3, thumps: readonly number[], opts: { from: number; until?: number; into?: V3; shove?: number; quick?: readonly number[] }): V3 => {
  const high = shoveRise(n, thumps, opts)
  if (high === 0) return [0, 0, 0]
  const lift = liftOf(n, [opts.from, ...thumps])
  const away = sub(glass.at, at)
  const leaf = unit([away[0], away[1], 0], [0, -1, 0])
  let along: V3 = [-leaf[1], leaf[0], 0]
  if (opts.into) { if (dot(along, opts.into) > 0) along = mul(along, -1) } else if (lift % 2 === 1) along = mul(along, -1)
  return add([0, 0, high], mul(along, 0.25 * high))
}

// A COMER: a steel ball on this frame. `at`: its middle now. `from`: the frame he turns to face it. `hit`: the frame of its blow. `way`: which way the blow drove him. `hard` 0 to 1.
// `round`: which way round he comes to face it as the lens sees it, 1 or -1 (left out: the shorter way). Give it for a comer from dead behind him: there the shorter
// way changes sides from frame to frame, and he would jump.
// `build`, `past`: the comer's blow as a BUILT throw (see `Blow`): thrown over two film pictures, once past his line, then still.
export interface Comer { at: V3; from: number; hit: number; way: V3; hard?: number; over?: number; turn?: 1 | -1; round?: 1 | -1; build?: number; past?: number }

// From the seat `a` toward the seat `b`, `k` of the way, coming round his own face the way `round` says (1 or -1) where it is given and the shorter way is in doubt.
const round = (a: Seat, b: Seat, k: number, sense?: 1 | -1): Seat => {
  if (sense === undefined || k <= 0 || k >= 1) return mixSeat(a, b, k)
  const flat = across(b.tip, a.face)
  if (len(flat) < 1e-6) return mixSeat(a, b, k)
  let angle = Math.atan2(dot(cross(a.tip, flat), a.face), dot(a.tip, flat))
  // The sense is for a turn whose shorter way is in doubt (over a third of a turn): a thing a little to one side is turned to the short way, whatever the sense
  // says, or he would spin nearly a whole turn to face what is almost in front of him.
  if (Math.abs(angle) > TAU / 3) {
    if (sense > 0 && angle < 0) angle += TAU
    if (sense < 0 && angle > 0) angle -= TAU
  }
  // The turn in his own plane first, then what is left of the way (the tilt of his face) by the shortest turn.
  return mixSeat(swung(a, a.face, angle * k), b, k * k)
}

// ACT 7, FACING EACH OF THREE STEEL BALLS AND KNOCKED BY EACH (shot 4.3): from `from` his tip comes round onto the comer (over `over` frames, left out: 7) and stays on it as it comes;
// its blow knocks him off line; then he lets it go over `back` frames (left out: 10) and is as `rest` again (left out: point first along his heading). COMERS IN ONE FILE:
// where the next comer's `from` falls before he has let the last one go, he does not go back to his rest between them: his tip goes straight from the one to the other
// (the short way; `round` only where that is in doubt) and he lets go after the last of them. So three blows ten frames apart are three looks and three knocks, not a spin.
// `ring`: the frames a blow rings in him (left out: 14). Hands in: the frame, the ball, the lens's eye, the comers in order. Comes back: his seat.
// `hold`: the law for every blow, as `knocked` takes it (3: his throw holds on the blow's frame and the three after, dying). Left out: the old shape.
export function facing(n: number, glass: Glass, eye: Eye, comers: readonly Comer[], opts: { rest?: Seat; back?: number; ring?: number; swing?: number; show?: number; hold?: number } = {}): Seat {
  const show = opts.show ?? SHOW
  const back = Math.max(1, opts.back ?? 10)
  let seat = opts.rest ?? ride(n, glass, eye, { show })
  // The frame he lets each comer go on: its own blow, or the blow of the last comer in its file.
  const ends = comers.map((c) => c.hit)
  for (let i = comers.length - 2; i >= 0; i--) if (comers[i + 1]!.from <= comers[i]!.hit + back) ends[i] = ends[i + 1]!
  let look: Seat | undefined
  let first: Comer | undefined
  let on = 0
  comers.forEach((c, i) => {
    if (n < c.from) return
    const k = ease((n - c.from) / Math.max(1, c.over ?? 7))
    // Until its blow his tip is on the comer; once it has struck him he does not follow it as it flies off: his tip stays on where the blow came from.
    const to = aimed(glass, eye, n > c.hit ? sub(glass.at, mul(unit(c.way, [0, -1, 0]), ROOM.ball)) : c.at, show)
    // A comer of the same file takes his tip over from the one before it; a comer alone is turned to from his rest.
    const filed = i > 0 && look !== undefined && c.from <= comers[i - 1]!.hit + back
    look = filed ? round(look!, to, k, c.round) : to
    if (!filed) first = c
    on = Math.max(on, k * (1 - ease((n - ends[i]!) / back)))
  })
  if (look && on > 0) seat = round(seat, look, on, first?.round)
  // A steel ball's blow throws his tip further round than another blow (`swing`, radians at its fullest for a blow of 1; left out: 2.2, about 95 degrees on the frame
  // after the hardest blow): among three dark balls a small jolt of a small arrow is not seen.
  // Every comer throws his tip the SAME way round as the lens sees it unless the caller says otherwise (`turn`, left out: 1, against the clock): one blow thrown
  // one way and the next the other read as a throw and a glance. The caller picks the way that takes his tip DOWN the picture in his lens.
  return knocked(seat, n, comers.map((c) => ({ n: c.hit, way: c.way, hard: c.hard, turn: c.turn ?? 1, ...(c.build !== undefined ? { build: c.build, past: c.past } : {}) })), { ring: opts.ring, swing: opts.swing ?? 2.2, hold: opts.hold })
}
