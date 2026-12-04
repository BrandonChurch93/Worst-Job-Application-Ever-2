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
// lip (rulings T88 C 2, T92). The lens only settles and creeps then. FROM THE CLICK THE LENS LEAVES WITH HIM AGAIN, thrown with a share of his own
// step, and GOES WITH HIM UP THE STREET, rising as it goes so that the highway's wire does not lie over him at the sign (ruling T91 A 5). The look
// does not chase him: it is laid through FOUR PICTURES, one on each blow's name (the left slingshot's kick, the lip of the chute's mouth, the sign,
// the cut), each saying where he stands in it, and between them the look's own line turns evenly; he crosses the picture from blow to blow.
import { TIER_Y, floorZ, table } from '../../../../table/layout'
import { has } from '../../clock'
import { NAMES, type Take } from './take'
import { add, aim, len, mix, mix3, mul, share, smooth, sub, unit, type V3, type View } from './math'

const Y2 = TIER_Y[2]!
const G2 = floorZ(2)

// THE ONE TABLE OF THIS VIEW'S NUMBERS (ruling R4). Places in balls: x across, y down the page from the Street's top, z up from the Street's floor.
export const K = {
  // names of the take that ./take.ts NAMES does not hold (pin_lens: take them into NAMES when you like). `bank` is the left Street slingshot's kick
  // after the click: the first of these the take has after click1 (slingWire leaves with ruling T87; bank.1 is the new way's name). Every name is
  // asked of the clock before it is read (order 698); one the take does not have leaves its key out
  names: { sling: 'slingHazard', wall: 'wallTop', bank: ['slingWire', 'bank.1'], lip: ['bank.2'] },
  // the lens's way: where it stands on the kick's frame; it LEAVES WITH HIM, at his own speed and along his own line as the take gives them on that
  // frame (ruling T75 e: no start from rest), and its speed dies to a third over `die` frames; `to` is where it has come `arrive` times the time
  // from the kick to the top wall after the kick: a little after that blow, so that it does not brake on the blow's frame
  from: [7.2, 11.75, 1.3] as V3,
  to: [9.8, 12.6, 1.5] as V3,
  die: 4,
  arrive: 1.25,
  // the creep from there on, in balls a frame, so that the lens is never at rest
  creep: [0.0008, -0.0025, 0.0006] as V3,
  // over how many frames each side his place is evened for the look
  even: 3,
  // FROM THE CLICK the lens leaves with him again: thrown with `with` of his own step on the click's frame, dying over `die` frames, and the rest
  // of the way to `to` laid on gently; it has come there `arrive` times the time from the click to the cut after the click (after the cut: it is
  // still under way on its last frame). `start`: how much of its even turn the look has on the click's own frame (0: it starts from rest)
  go: { with: 0.4, die: 6, to: [9.7, 10.0, 2.6] as V3, arrive: 1.1, start: 0.6 },
  // at each name: how wide the lens sees (degrees), and where HE stands in the picture on that frame (across, down; 0 to 1). On `wall` it is where
  // THE CLICK'S PLACE (where he lies on click1) stands, and it stands there on every frame from the top wall to the click: the flipper and the
  // drain are fixed in the picture and he moves (rulings T88 C 2, T92). `bank` is the left slingshot's kick, `lip` the blow on the lip of the
  // chute's mouth, `sign` the blow on the sign, `end` the cut.
  keys: [
    { on: 'kick', fov: 33, spot: [0.45, 0.46] },
    { on: 'sling', fov: 36, spot: [0.62, 0.5] },
    { on: 'wall', fov: 38, spot: [0.5, 0.45] },
    { on: 'bank', fov: 36, spot: [0.3, 0.5] },
    { on: 'lip', fov: 36, spot: [0.7, 0.4] },
    { on: 'sign', fov: 36, spot: [0.5, 0.5] },
    { on: 'end', fov: 36, spot: [0.85, 0.55] }
  ] as { on: 'kick' | 'sling' | 'wall' | 'bank' | 'lip' | 'sign' | 'end'; fov: number; spot: [number, number] }[]
}
type On = (typeof K.keys)[number]['on'] | 'click'

// The frame of a key's name, or null where the take has no such name (the kick and the click are pin_lens's rows of names, which always answer).
const at = (take: Take, on: On): number | null => {
  if (on === 'kick') return take.frameOf(NAMES.kick)
  if (on === 'click') return take.frameOf(NAMES.click1)
  if (on === 'sign') return take.frameOf(NAMES.signHit)
  if (on === 'end') return take.frameOf(NAMES.dark)
  if (on === 'bank' || on === 'lip') {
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
// Where the lens stands on a frame: the kick's place, and from it the way it is thrown with him (his own step on the kick's frame, dying), the rest of
// the way to K.to laid on gently (it has no speed of its own on the kick's frame), and from its coming there on the creep. From the click the same
// again on top of it: thrown with a share of his step on the click's frame, the rest of the way to K.go.to laid on gently.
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
export const eyeAt = (take: Take, n: number): V3 => {
  const click = at(take, 'click')!
  let p = eyeTo(take, n)
  if (n > click) {
    const end = at(take, 'end')!
    const come = click + K.go.arrive * Math.max(1, end - click)
    const th = thrown(mul(sub(ball(take, click + 1), ball(take, click)), K.go.with), K.go.die, n - click)
    const u = share(n, click, come)
    p = add(add(p, th.way), mul(sub(sub(K.go.to, eyeTo(take, click)), th.whole), u * u * (3 - 2 * u)))
  }
  return [p[0], Y2 + p[1], G2 + p[2]]
}

// AFTER THE CLICK: the look's line and width on a frame. The pictures the take has names for, in their order (one whose name is lost, or does not
// fall after the one before it, is left out); the look's line goes through them, bent evenly (each picture's turn is the mean of the turns to its
// two neighbours), and stands on the last.
const after = (take: Take, n: number, d0: V3, fov0: number): { d: V3; fov: number } => {
  const click = at(take, 'click')!
  const knots: { n: number; d: V3; fov: number }[] = [{ n: click, d: d0, fov: fov0 }]
  for (const on of ['bank', 'lip', 'sign', 'end'] as const) {
    const f = at(take, on)
    if (f === null || f <= knots[knots.length - 1]!.n) continue
    const k = key(on)
    const eye = eyeAt(take, f)
    knots.push({ n: f, d: unit(sub(aim(eye, ball(take, f), k.spot[0], k.spot[1], k.fov), eye)), fov: k.fov })
  }
  const last = knots.length - 1
  if (last === 0 || n >= knots[last]!.n) return { d: knots[last]!.d, fov: knots[last]!.fov }
  let i = 0
  while (n >= knots[i + 1]!.n) i++
  const a = knots[i]!, b = knots[i + 1]!
  const span = b.n - a.n
  const slope = (j: number): V3 => {
    if (j === 0) return mul(sub(knots[1]!.d, knots[0]!.d), K.go.start / (knots[1]!.n - knots[0]!.n))
    if (j === last) return mul(sub(knots[j]!.d, knots[j - 1]!.d), 1 / (knots[j]!.n - knots[j - 1]!.n))
    return mul(sub(knots[j + 1]!.d, knots[j - 1]!.d), 1 / (knots[j + 1]!.n - knots[j - 1]!.n))
  }
  const t = (n - a.n) / span
  const h00 = 2 * t * t * t - 3 * t * t + 1, h10 = t * t * t - 2 * t * t + t, h01 = -2 * t * t * t + 3 * t * t, h11 = t * t * t - t * t
  const d = unit(add(add(mul(a.d, h00), mul(slope(i), h10 * span)), add(mul(b.d, h01), mul(slope(i + 1), h11 * span))))
  return { d, fov: mix(a.fov, b.fov, smooth(t)) }
}

export const kickToClick2 = (take: Take, n: number): View => {
  const eye = eyeAt(take, n)
  const him = ball(take, n)
  const click = at(take, 'click')!
  const hold = key('wall')
  // the hold's picture: the click's place at the hold's spot
  const lip = ball(take, click)
  if (n > click) {
    // after the click: from the hold's picture, as it stands on the click's frame, through the pictures on the blows' names
    const eye0 = eyeAt(take, click)
    const { d, fov } = after(take, n, unit(sub(aim(eye0, lip, hold.spot[0], hold.spot[1], hold.fov), eye0)), hold.fov)
    return { eye, at: add(eye, mul(d, len(sub(him, eye)))), fov, sharp: him, open: 0 }
  }
  // up to the click: the keys the take has, kick first; the last of them is followed by the hold's picture, which begins on the top wall
  const pre = (['kick', 'sling'] as const).map((on) => ({ n: at(take, on), k: key(on) })).filter((q): q is { n: number; k: (typeof K.keys)[number] } => q.n !== null)
  const last = pre[pre.length - 1]!
  if (n < last.n) {
    const a = pre[0]!
    const k = smooth(share(n, a.n, last.n))
    const fov = mix(a.k.fov, last.k.fov, k)
    return { eye, at: aim(eye, evened(take, n), mix(a.k.spot[0], last.k.spot[0], k), mix(a.k.spot[1], last.k.spot[1], k), fov), fov, sharp: him, open: 0 }
  }
  // from the last blow before it to the top wall the look goes over from HIM to the click's place; from the top wall to the click it is on that
  // place alone
  const k = smooth(share(n, last.n, at(take, 'wall') ?? click))
  const fov = mix(last.k.fov, hold.fov, k)
  return { eye, at: aim(eye, mix3(evened(take, n), lip, k), mix(last.k.spot[0], hold.spot[0], k), mix(last.k.spot[1], hold.spot[1], k), fov), fov, sharp: him, open: 0 }
}
