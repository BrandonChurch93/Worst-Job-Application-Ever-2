// scratch, unread (order 715): would replace src/scenes/pinball/kit/lens/click.ts (md5 e946221d8a0df26072dd9f471a9c8ff2 at head 2b52a3d7). As it lay on pin_lens_2's machine: /tmp/click_F.ts, md5 09d0e646e3c369c566ab7d3558599dbc before this line. Old trial for ruling T117 F (the sign's capitals); no switch.
// PINBALL SCENE, THE LENS KIT: THE LOW VIEW FROM THE FIREHOUSE'S KICK THROUGH THE FIRST CLICK AND ON (pin_lens_2; rulings T34, T40, T75 e, T82,
// T87, T88 C 2 and I). ONE view, no cut in it, from `houseKick`: it stands in the place of view 09 of ./index.ts, with the same shape, a plain
// function of n that keeps no memory. Every frame is read through the take, by its name, and every name is asked for first (`has`): a name the
// take does not have leaves its key out and the view still stands. No frame is typed here.
//
// WHAT IT DOES. The lens stays INSIDE the Street's well, low over the apron (beyond the apron's foot it stands under the page and the page's own
// body ghosts across the picture: SEEN on drawn frames). On the kick's frame it stands low before the firehouse, the door ahead, he a fifth of the
// picture's height or more; it LEAVES WITH HIM, at his own speed and along his own line, and its speed dies as he crosses the Street. The look is
// laid on HIS OWN PLACE, evened over a few frames so that it does not jerk on a blow, through the right slingshot's blow.
// FROM THAT BLOW TO THE TOP WALL the look goes over from him to THE PLACE OF THE CLICK, the right flipper's lip, and FROM THE TOP WALL TO THE CLICK
// it is laid on that place alone: the dead flipper and the drain stand FIXED in the picture and HE falls to the flipper and rolls down it to the
// lip (rulings T88 C 2, T92). The lens only settles and creeps then. FROM THE CLICK THE LENS LEAVES WITH HIM AGAIN, with a share of his own step,
// and GOES WITH HIM UP THE STREET (rulings T91 A 5, T103 b, T107 f, T111 a 1): up the Street's right side, UNDER the highway's wire ramp where
// it stands three balls up, and round to the east of him beyond the ramp's trestles, so that from the lip of the chute's mouth to the blow on
// the firehouse and the steel ball's start no rail, wire, hoop or trestle lies between the lens and him (as ./cover.ts reckons them: the four
// wires, and the hoops and trestles as src/table/real/play/ramps.ts builds them). The look GOES WITH HIM: it is laid on his own place and where
// he stands in the picture moves only slowly, from one picture on a blow's name to the next (the left slingshot's kick, the lip of the chute's
// mouth, the firehouse's wall under the sign, the cut).
// WHAT THIS WAY LOSES (MEASURED by projection, pin_lens_2): from the east the firehouse's wall where he strikes is seen square and the sign on
// its roof stands whole above it, but EDGE ON and from its back (ruling T107 b; the sign's face is read before the click, in another view); the
// lens runs faster than he while it passes under the ramp; and a trestle's leg crosses him lightly on two film pictures on his way up, where
// his own way passes through that leg (ruling T113 b).
import { TIER_Y, floorZ, table } from '../../../../table/layout'
import { has } from '../../clock'
import { NAMES, type Take } from './take'
import { add, aim, mix, mix3, mul, seen, share, smooth, sub, type V3, type View } from './math'

const Y2 = TIER_Y[2]!
const G2 = floorZ(2)

// THE ONE TABLE OF THIS VIEW'S NUMBERS (ruling R4). Places in balls: x across, y down the page from the Street's top, z up from the Street's floor.
export const K = {
  // names of the take that ./take.ts NAMES does not hold (pin_lens: take them into NAMES when you like). `bank` is the left Street slingshot's kick
  // after the click: the first of these the take has after click1 (slingWire leaves with ruling T87; bank.1 is the new way's name). Every name is
  // asked of the clock before it is read (order 698); one the take does not have leaves its key out
  names: { sling: 'slingHazard', wall: 'wallTop', bank: ['slingWire', 'bank.1'], lip: ['bank.2'], steel: ['steelOut'] },
  // the lens's way: where it stands on the kick's frame; it LEAVES WITH HIM, at his own speed and along his own line as the take gives them on that
  // frame (ruling T75 e: no start from rest), and its speed dies to a third over `die` frames; `to` is where it has come `arrive` times the time
  // from the kick to the top wall after the kick: a little after that blow, so that it does not brake on the blow's frame
  from: [6.6, 11.75, 5.5] as V3,
  to: [9.8, 12.6, 1.5] as V3,
  die: 4,
  arrive: 1.25,
  // the creep from there on, in balls a frame, so that the lens is never at rest
  creep: [0.0008, -0.0025, 0.0006] as V3,
  // THE FIREHOUSE'S SIGN IS READ ON THE KICK (ruling T117 F): for `hold` frames from the kick the look stands on the sign (the firehouse's own
  // box in the table: the middle of its roof's south edge, `up` balls over the roof), which keeps the place `spot` in the picture while he
  // leaves it across the picture; from then on the look goes with him. The lens itself moves all the while.
  read: { model: 'street.firehouse', up: 0.19, south: 0.2, hold: 6.5, spot: [0.24, 0.13] as [number, number] },
  // over how many frames each side his place is evened for the look
  even: 3,
  // FROM THE CLICK the lens leaves with him again and GOES WITH HIM UP THE STREET (rulings T91 A 5, T103 b): on the click's frame it has `with`
  // of his own step; from there its way is laid through the places of `way`, each on a blow's name (or at a `share` of the frames from one name
  // `on` to another `to`; `go`: the place's own speed, balls a frame, where the even bend is not wanted), bent evenly from one to the next. No
  // frame is typed: a place whose name the take has lost is left out. The places lie UP THE STREET'S RIGHT SIDE, pass under the highway's ramp
  // near its high end and come round to the east of him, beyond the trestles: found by search over the whole reckoning of ./cover.ts
  // (rulings T107 f, T111 a 1).
  go: {
    with: 0.65,
    way: [
      { on: 'bank', eye: [8.95, 10.8, 1.55] },
      { on: 'bank', to: 'lip', share: 0.43, eye: [11.7, 7.75, 1.45] },
      { on: 'bank', to: 'lip', share: 0.71, eye: [13.15, 4.9, 1.25] },
      { on: 'lip', eye: [13.8, 2.9, 1.1] },
      { on: 'lip', to: 'sign', share: 0.5, eye: [11.45, 2.1, 0.75] },
      { on: 'sign', eye: [10.7, 2.25, 1.55] },
      { on: 'sign', to: 'end', share: 0.33, eye: [12, 2.15, 2.55] },
      { on: 'sign', to: 'end', share: 0.67, eye: [12.8, 1.95, 2.45] },
      { on: 'end', eye: [12.85, 2.95, 1.6] }
    ] as { on: 'bank' | 'lip' | 'sign' | 'steel' | 'end'; to?: 'lip' | 'sign' | 'steel' | 'end'; share?: number; eye: V3; go?: V3 }[]
  },
  // at each name: how wide the lens sees (degrees), and where HE stands in the picture on that frame (across, down; 0 to 1). On `wall` it is where
  // THE CLICK'S PLACE (where he lies on click1) stands, and it stands there on every frame from the top wall to the click: the flipper and the
  // drain are fixed in the picture and he moves (rulings T88 C 2, T92). `bank` is the left slingshot's kick, `lip` the blow on the lip of the
  // chute's mouth, `sign` the blow on the sign, `end` the cut.
  keys: [
    { on: 'kick', fov: 33, spot: [0.55, 0.5] },
    { on: 'sling', fov: 36, spot: [0.7, 0.5] },
    { on: 'wall', fov: 38, spot: [0.5, 0.45] },
    { on: 'bank', fov: 44, spot: [0.46, 0.42] },
    { on: 'lip', fov: 44, spot: [0.46, 0.54] },
    { on: 'sign', fov: 44, spot: [0.39, 0.62] },
    { on: 'end', fov: 44, spot: [0.39, 0.59] }
  ] as { on: 'kick' | 'sling' | 'wall' | 'bank' | 'lip' | 'sign' | 'end'; fov: number; spot: [number, number] }[]
}
type On = (typeof K.keys)[number]['on'] | 'click' | 'steel'

// The frame of a key's name, or null where the take has no such name (the kick and the click are pin_lens's rows of names, which always answer).
const at = (take: Take, on: On): number | null => {
  if (on === 'kick') return take.frameOf(NAMES.kick)
  if (on === 'click') return take.frameOf(NAMES.click1)
  if (on === 'sign') return take.frameOf(NAMES.signHit)
  if (on === 'end') return take.frameOf(NAMES.dark)
  if (on === 'bank' || on === 'lip' || on === 'steel') {
    const click = take.frameOf(NAMES.click1)
    const after = K.names[on].filter((name) => has(name)).map((name) => take.frameOf(name)).filter((f) => f > click)
    return after.length ? Math.min(...after) : null
  }
  return has(K.names[on]) ? take.frameOf(K.names[on]) : null
}
const key = (on: On) => K.keys.find((q) => q.on === on)!

// His middle on a frame (the take gives the floor under him), and the same evened over K.even frames each side, never reading before the kick.
const ball = (take: Take, n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z + 0.5]
}
// It never reads past the click from before it, nor back over the click from after it: the look does not know the blow before it falls.
const evened = (take: Take, n: number): V3 => {
  const first = at(take, 'kick')!
  const click = at(take, 'click')!
  const lo = n > click ? click : first
  const hi = n > click ? Infinity : click
  let sum: V3 = [0, 0, 0]
  for (let i = -K.even; i <= K.even; i++) sum = add(sum, ball(take, Math.min(hi, Math.max(lo, n + i))))
  return mul(sum, 1 / (2 * K.even + 1))
}
// Where the lens stands on a frame up to the click: the kick's place, and from it the way it is thrown with him (his own step on the kick's frame,
// dying), the rest of the way to K.to laid on gently (it has no speed of its own on the kick's frame), and from its coming there on the creep.
const thrown = (step: V3, die: number, t: number): { way: V3; whole: V3 } => {
  const whole = 1 / (1 - Math.exp(-1 / die))
  return { way: mul([step[0], step[1], 0], whole * (1 - Math.exp(-Math.max(0, t) / die))), whole: mul([step[0], step[1], 0], whole) }
}
const eyeTo = (take: Take, n: number): V3 => {
  const kick = at(take, 'kick')!
  const come = kick + K.arrive * ((at(take, 'wall') ?? at(take, 'sling') ?? at(take, 'click')!) - kick)
  const th = thrown(sub(ball(take, kick + 1), ball(take, kick)), K.die, n - kick)
  const u = share(n, kick, come)
  return add(add(add(K.from, th.way), mul(sub(sub(K.to, K.from), th.whole), u * u * (3 - 2 * u))), mul(K.creep, Math.max(0, n - come)))
}
// One span of an evenly bent line (Hermite): from a to b with the slopes sa and sb (a frame each), at the share t of the span of `span` frames.
const bent = (a: V3, sa: V3, b: V3, sb: V3, span: number, t: number): V3 => {
  const h00 = 2 * t * t * t - 3 * t * t + 1, h10 = t * t * t - 2 * t * t + t, h01 = -2 * t * t * t + 3 * t * t, h11 = t * t * t - t * t
  return add(add(mul(a, h00), mul(sa, h10 * span)), add(mul(b, h01), mul(sb, h11 * span)))
}
// The slope of a line of knots at knot j: the mean way from the knot before to the knot after; `first` on the first knot; on the last the way to it.
const slopeAt = (knots: { n: number; p: V3; go?: V3 }[], j: number, first: V3): V3 => {
  const last = knots.length - 1
  if (knots[j]!.go) return knots[j]!.go!
  if (j === 0) return first
  if (j === last) return mul(sub(knots[j]!.p, knots[j - 1]!.p), 1 / (knots[j]!.n - knots[j - 1]!.n))
  return mul(sub(knots[j + 1]!.p, knots[j - 1]!.p), 1 / (knots[j + 1]!.n - knots[j - 1]!.n))
}
const along = (knots: { n: number; p: V3; go?: V3 }[], n: number, first: V3): V3 => {
  const last = knots.length - 1
  if (last === 0) return add(knots[0]!.p, mul(first, n - knots[0]!.n))
  if (n >= knots[last]!.n) return add(knots[last]!.p, mul(slopeAt(knots, last, first), n - knots[last]!.n))
  let i = 0
  while (n >= knots[i + 1]!.n) i++
  const a = knots[i]!, b = knots[i + 1]!
  return bent(a.p, slopeAt(knots, i, first), b.p, slopeAt(knots, i + 1, first), b.n - a.n, (n - a.n) / (b.n - a.n))
}
export const eyeAt = (take: Take, n: number): V3 => {
  const click = at(take, 'click')!
  let p = eyeTo(take, n)
  if (n > click) {
    const knots: { n: number; p: V3; go?: V3 }[] = [{ n: click, p: eyeTo(take, click) }]
    for (const w of K.go.way) {
      // a place between two names lies at its share of the frames from the one to the other (no frame is typed)
      const a = at(take, w.on)
      const b = w.to ? at(take, w.to) : a
      const f = a === null || b === null ? null : Math.round(mix(a, b, w.share ?? 0))
      if (f !== null && f > knots[knots.length - 1]!.n) knots.push({ n: f, p: w.eye, go: w.go })
    }
    const step = sub(ball(take, click + 1), ball(take, click))
    p = along(knots, n, mul([step[0], step[1], 0], K.go.with))
  }
  return [p[0], Y2 + p[1], G2 + p[2]]
}

// AFTER THE CLICK (ruling T103 b): THE LOOK GOES WITH HIM. It is laid on his own place, evened over as many frames each side as lie between the
// frame and the click (K.even at most: on the click's own frame it is his place itself, and it never reads back over the click), and WHERE HE
// STANDS IN THE PICTURE moves only slowly: from the hold's spot on the click through the spots of the pictures the take has names for (the left
// slingshot's kick, the lip of the chute's mouth, the sign, the cut), bent evenly from one to the next; the lens's width goes the same way. So he
// keeps his place in the picture from one film picture to the next and the lens does not swing against him.
const follow = (take: Take, n: number): V3 => {
  const click = at(take, 'click')!
  // The reach h is no whole number on a part of a frame (the film draws each picture from parts of a frame): the same count of places is read
  // on every frame, spread over the reach, so the look bends evenly through the parts of a frame too.
  const h = Math.min(K.even, Math.max(0, n - click))
  let sum: V3 = [0, 0, 0]
  for (let i = -K.even; i <= K.even; i++) sum = add(sum, ball(take, n + (i * h) / K.even))
  return mul(sum, 1 / (2 * K.even + 1))
}
const after = (take: Take, n: number): { spot: [number, number]; fov: number } => {
  const click = at(take, 'click')!
  const hold = key('wall')
  const knots: { n: number; p: V3 }[] = [{ n: click, p: [hold.spot[0], hold.spot[1], hold.fov] }]
  for (const on of ['bank', 'lip', 'sign', 'end'] as const) {
    const f = at(take, on)
    if (f === null || f <= knots[knots.length - 1]!.n) continue
    const k = key(on)
    knots.push({ n: f, p: [k.spot[0], k.spot[1], k.fov] })
  }
  const last = knots[knots.length - 1]!
  const q = n >= last.n ? last.p : along(knots, n, [0, 0, 0])
  return { spot: [q[0], q[1]], fov: q[2] }
}

// One bent span of a number (Hermite): from a to b with the slopes sa and sb (over the whole span), at the share t.
const bent1 = (a: number, b: number, sa: number, sb: number, t: number): number => {
  const t2 = t * t
  const t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * sa + (-2 * t3 + 3 * t2) * b + (t3 - t2) * sb
}
export const kickToClick2 = (take: Take, n: number): View => {
  const eye = eyeAt(take, n)
  const him = ball(take, n)
  const click = at(take, 'click')!
  const hold = key('wall')
  // the hold's picture: the click's place at the hold's spot
  const lip = ball(take, click)
  if (n > click) {
    // after the click the look goes with him: his evened place at the spot the pictures on the blows' names give for this frame
    const { spot, fov } = after(take, n)
    return { eye, at: aim(eye, follow(take, n), spot[0], spot[1], fov), fov, sharp: him, open: 0 }
  }
  // up to the click: the keys the take has, kick first; the last of them is followed by the hold's picture, which begins on the top wall
  const pre = (['kick', 'sling'] as const).map((on) => ({ n: at(take, on), k: key(on) })).filter((q): q is { n: number; k: (typeof K.keys)[number] } => q.n !== null)
  const last = pre[pre.length - 1]!
  if (n < last.n) {
    const a = pre[0]!
    const k = smooth(share(n, a.n, last.n))
    const fov = mix(a.k.fov, last.k.fov, k)
    const house = table.models.find((m) => m.id === K.read.model)
    const spotOf = (m: number): [number, number] => {
      const q = smooth(share(m, a.n, last.n))
      return [mix(a.k.spot[0], last.k.spot[0], q), mix(a.k.spot[1], last.k.spot[1], q)]
    }
    if (!house) {
      const s = spotOf(n)
      return { eye, at: aim(eye, evened(take, n), s[0], s[1], fov), fov, sharp: him, open: 0 }
    }
    // the sign's place, and the look that holds it at its spot of the picture from the lens's place on a frame
    const sign: V3 = [house.box[0] + house.box[2] / 2, house.box[1] + house.box[3] - K.read.south, G2 + house.h + K.read.up]
    const held = (m: number): View => {
      const e = eyeAt(take, m)
      const f = mix(a.k.fov, last.k.fov, smooth(share(m, a.n, last.n)))
      return { eye: e, at: aim(e, sign, K.read.spot[0], K.read.spot[1], f), fov: f }
    }
    const n0 = a.n + K.read.hold
    if (n <= n0) return { eye, at: held(n).at, fov, sharp: him, open: 0 }
    // from there the look goes WITH HIM: his place in the picture runs on from where he stood in the held picture, at the speed he had in it,
    // and comes evenly to rest on the spot of the next blow's key (one bent span; he is not caught up with: the lens does not chase him, T82)
    const inHeld = (m: number) => seen(held(m), evened(take, m))
    const was = inHeld(n0)
    const before = inHeld(n0 - 0.5)
    const span = last.n - n0
    const sx = bent1(was.x, last.k.spot[0], (was.x - before.x) * 2 * span, 0, share(n, n0, last.n))
    const sy = bent1(was.y, last.k.spot[1], (was.y - before.y) * 2 * span, 0, share(n, n0, last.n))
    return { eye, at: aim(eye, evened(take, n), sx, sy, fov), fov, sharp: him, open: 0 }
  }
  // from the last blow before it to the top wall the look goes over from HIM to the click's place; from the top wall to the click it is on that
  // place alone
  const k = smooth(share(n, last.n, at(take, 'wall') ?? click))
  const fov = mix(last.k.fov, hold.fov, k)
  return { eye, at: aim(eye, mix3(evened(take, n), lip, k), mix(last.k.spot[0], hold.spot[0], k), mix(last.k.spot[1], hold.spot[1], k), fov), fov, sharp: him, open: 0 }
}
