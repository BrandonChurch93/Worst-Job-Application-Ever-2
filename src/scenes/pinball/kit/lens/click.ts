// PINBALL SCENE, THE LENS KIT: THE LOW VIEW FROM THE FIREHOUSE'S KICK THROUGH THE FIRST CLICK (pin_lens_2; rulings T34 and T40, lines L55 to L58 of
// the choreography v3.4). ONE view, no cut in it, from `houseKick` to the cut on `shot4.1`: it stands in the place of view 09 of ./index.ts, with the
// same shape, a plain function of n that keeps no memory. Every frame is read through the take (NAMES of ./take.ts, and the three names of the take
// that table does not hold yet, in K.names below); no frame is typed here.
//
// WHAT IT DOES (second lay, after ruling T75 e). The lens stays INSIDE the Street's well, low over the apron (beyond the apron's foot it stands under
// the page and the page's own body ghosts across the picture: SEEN on drawn frames). On the kick's frame it stands low before the firehouse, the door
// ahead, he a fifth of the picture's height or more; it LEAVES WITH HIM, at his own speed along his own line, and its speed dies as he crosses the
// Street: it has come to the right Street flipper's tip end when the slingshot strikes him. From there it only creeps: the top wall, the slow fall at
// the lens, the landing on the flipper, the roll to the tip and the click. AFTER THE CLICK THE LENS DOES NOT CHASE HIM (ruling T82 b): he leaves ahead
// of it toward the left Street slingshot, and the look turns after him from the click's place to that slingshot, slowly at first so that the raised
// flipper stays whole in the picture, and it goes on turning at the pace it has on slingWire until the cut. It never turns back.
// The look is laid on HIS OWN PLACE, evened over a few frames so that it does not jerk on a blow; where he stands in the picture is set at each name.
import { TIER_Y, floorZ, table } from '../../../../table/layout'
import { NAMES, type Take } from './take'
import { add, aim, dot, len, mix, mul, share, smooth, sub, unit, type V3, type View } from './math'

const Y2 = TIER_Y[2]!
const G2 = floorZ(2)

// THE ONE TABLE OF THIS VIEW'S NUMBERS (ruling R4). Places in balls: x across, y down the page from the Street's top, z up from the Street's floor.
export const K = {
  // names of the take that ./take.ts NAMES does not hold yet (pin_lens: take them into NAMES when you wire this in)
  names: { sling: 'slingHazard', wall: 'wallTop', slow: 'slowFull', wire: 'slingWire' },
  // the lens's way: where it stands on the kick's frame; it LEAVES WITH HIM, at his own speed and along his own line as the take gives them on that
  // frame (ruling T75 e: no start from rest), and its speed dies to a third over `die` frames; `to` is where it has arrived when the film is fully slow
  from: [7.2, 11.75, 1.3] as V3,
  to: [10.4, 12.55, 1.3] as V3,
  die: 5,
  // the creep in, the whole view long (so the lens is never at rest), in balls over the view
  press: [0.25, -0.75, 0.2] as V3,
  // over how many frames each side his place is evened for the look
  even: 3,
  // after the click the look is laid on the click's place and turns to this thing of the table, which he strikes on slingWire (ruling T82 b: the
  // lens does not chase him); `late` bends the turn: 1 is even, more is slow at first and quicker toward slingWire
  answer: 'street.sling.left',
  late: 1.3,
  // how wide the lens sees on the cut: after the slingshot's blow the picture closes again, so that he stays an eighth of its height as he leaves
  out: 48,
  // at each name: how wide the lens sees (degrees), and where he stands in the picture (across, down; 0 to 1); on `wire` it is where the middle of
  // K.answer stands, and from there to the cut the turn goes on as it went
  keys: [
    { on: 'kick', fov: 33, spot: [0.45, 0.46] },
    { on: 'sling', fov: 36, spot: [0.62, 0.5] },
    { on: 'wall', fov: 32, spot: [0.56, 0.36] },
    { on: 'slow', fov: 40, spot: [0.56, 0.4] },
    { on: 'land', fov: 48, spot: [0.56, 0.38] },
    { on: 'click', fov: 56, spot: [0.42, 0.36] },
    { on: 'wire', fov: 60, spot: [0.1, 0.35] }
  ] as { on: 'kick' | 'sling' | 'wall' | 'slow' | 'land' | 'click' | 'wire'; fov: number; spot: [number, number] }[]
}

const at = (take: Take, on: (typeof K.keys)[number]['on'] | 'cut'): number =>
  on === 'kick' ? take.frameOf(NAMES.kick)
    : on === 'land' ? take.frameOf(NAMES.try3Land)
      : on === 'click' ? take.frameOf(NAMES.click1)
        : on === 'cut' ? take.frameOf(NAMES.wire)
          : take.frameOf(K.names[on])

// His middle on a frame (the take gives the floor under him), and the same evened over K.even frames each side, never reading before the kick.
const ball = (take: Take, n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z + 0.5]
}
// It never reads past the click from before it, nor back over the click from after it: the look does not know the blow before it falls.
const evened = (take: Take, n: number): V3 => {
  const first = at(take, 'kick')
  const click = at(take, 'click')
  const lo = n > click ? click : first
  const hi = n > click ? Infinity : click
  let sum: V3 = [0, 0, 0]
  for (let i = -K.even; i <= K.even; i++) sum = add(sum, ball(take, Math.min(hi, Math.max(lo, n + i))))
  return mul(sum, 1 / (2 * K.even + 1))
}
// The middle of the thing the look turns to after the click, at his own height over the floor.
const answer = (): V3 => {
  const t = table.slings.find((q) => q.id === K.answer)
  if (!t) throw new Error(`No slingshot called "${K.answer}"`)
  return [(t.a[0] + t.b[0] + t.c[0]) / 3, (t.a[1] + t.b[1] + t.c[1]) / 3, G2 + 0.5]
}
// How far the turn after the click has come: 0 on the click, 1 on slingWire, bent by K.late; past slingWire it goes on at the pace it has there.
const turned = (take: Take, n: number): number => {
  const click = at(take, 'click')
  const u = (n - click) / Math.max(1, at(take, 'wire') - click)
  return u <= 0 ? 0 : u <= 1 ? Math.pow(u, K.late) : 1 + K.late * (u - 1)
}

// Where the lens stands on a frame: the kick's place, and from it the way it is thrown with him (his own step on the kick's frame, dying), the rest of
// the way to K.to laid on gently (it has no speed of its own on the kick's frame), and the creep.
export const eyeAt = (take: Take, n: number): V3 => {
  const kick = at(take, 'kick')
  const step = sub(ball(take, kick + 1), ball(take, kick))
  const t = Math.max(0, n - kick)
  const whole = 1 / (1 - Math.exp(-1 / K.die))
  const thrown = mul([step[0], step[1], 0], whole * (1 - Math.exp(-t / K.die)))
  const rest = sub(sub(K.to, K.from), mul([step[0], step[1], 0], whole))
  const u = share(n, kick, at(take, 'slow'))
  const creep = mul(K.press, (n - kick) / Math.max(1, at(take, 'cut') - kick))
  const p = add(add(add(K.from, thrown), mul(rest, u * u * (3 - 2 * u))), creep)
  return [p[0], Y2 + p[1], G2 + p[2]]
}

export const kickToClick2 = (take: Take, n: number): View => {
  const eye = eyeAt(take, n)
  const him = ball(take, n)
  const last = K.keys.length - 1
  if (n > at(take, 'click')) {
    // after the click: from the click's key to slingWire's, and on
    const a = K.keys[last - 1]!
    const b = K.keys[last]!
    const w = turned(take, n)
    const fov = w <= 1 ? mix(a.fov, b.fov, w) : mix(b.fov, K.out, share(n, at(take, 'wire'), at(take, 'cut')))
    // the look's line on the click's place and its line on the answer, and between them an even turn of the line itself (not of a place: a near
    // place and a far one would make the turn quick at first); past slingWire the two lines are laid with slingWire's width, so that the closing
    // picture does not quicken the turn
    const wide = Math.max(fov, w <= 1 ? fov : b.fov)
    const d0 = unit(sub(aim(eye, evened(take, at(take, 'click')), a.spot[0], a.spot[1], wide), eye))
    const d1 = unit(sub(aim(eye, answer(), b.spot[0], b.spot[1], wide), eye))
    const whole = Math.acos(Math.max(-1, Math.min(1, dot(d0, d1))))
    const s = Math.sin(whole) || 1
    const d = unit(add(mul(d0, Math.sin((1 - w) * whole) / s), mul(d1, Math.sin(w * whole) / s)))
    return { eye, at: add(eye, mul(d, len(sub(him, eye)))), fov, sharp: him, open: 0 }
  }
  let i = 0
  while (i < last - 2 && n >= at(take, K.keys[i + 1]!.on)) i++
  const a = K.keys[i]!
  const b = K.keys[i + 1]!
  const k = smooth(share(n, at(take, a.on), at(take, b.on)))
  const fov = mix(a.fov, b.fov, k)
  return { eye, at: aim(eye, evened(take, n), mix(a.spot[0], b.spot[0], k), mix(a.spot[1], b.spot[1], k), fov), fov, sharp: him, open: 0 }
}
