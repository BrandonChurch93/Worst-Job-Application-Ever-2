// PINBALL SCENE, THE LENS KIT: THE LOW VIEW FROM THE FIREHOUSE'S KICK THROUGH THE FIRST CLICK (pin_lens_2; rulings T34 and T40, lines L55 to L58 of
// the choreography v3.4). ONE view, no cut in it, from `houseKick` to the cut on `shot4.1`: it stands in the place of view 09 of ./index.ts, with the
// same shape, a plain function of n that keeps no memory. Every frame is read through the take (NAMES of ./take.ts, and the three names of the take
// that table does not hold yet, in K.names below); no frame is typed here.
//
// WHAT IT DOES. On the kick's frame the lens stands low beyond the right Street flipper's tip, on the line from the firehouse's door over that tip: the
// door far in the picture's middle, the sign You're Fired over it, the flipper large in the foreground. It then goes LEFT round the flipper's end while
// he crosses the Street, strikes the right Street slingshot and the top wall, and comes back down the Street AT the lens; it has arrived, beside the
// flipper's tip and a little raised, before the film is fully slow. From there it only creeps in: he lands on the flipper, rolls to the tip and clicks,
// the gap and the plate Unemployment Office below him in the picture. After the click it goes with him to the cut.
// The look is laid on HIS OWN PLACE, evened over a few frames so that it does not jerk on a blow; where he stands in the picture is set at each name.
import { TIER_Y, floorZ } from '../../../../table/layout'
import { NAMES, type Take } from './take'
import { add, aim, mix, mix3, mul, share, smooth, type V3, type View } from './math'

const Y2 = TIER_Y[2]!
const G2 = floorZ(2)

// THE ONE TABLE OF THIS VIEW'S NUMBERS (ruling R4). Places in balls: x across, y down the page from the Street's top, z up from the Street's floor.
export const K = {
  // names of the take that ./take.ts NAMES does not hold yet (pin_lens: take them into NAMES when you wire this in)
  names: { sling: 'slingHazard', wall: 'wallTop', slow: 'slowFull' },
  // the lens's way: where it stands on the kick and where it has arrived when the film is fully slow; `curve` is how early the way is gone (1 is even)
  from: [14.3, 13.9, 1.5] as V3,
  to: [9.8, 15.5, 1.9] as V3,
  curve: 1.6,
  // the creep in, the whole view long (so the lens is never at rest), in balls over the view
  press: [0.15, -1.1, -0.15] as V3,
  // over how many frames each side his place is evened for the look
  even: 3,
  // at each name: how wide the lens sees (degrees), and where he stands in the picture (across, down; 0 to 1)
  keys: [
    { on: 'kick', fov: 26, spot: [0.5, 0.5] },
    { on: 'sling', fov: 28, spot: [0.7, 0.58] },
    { on: 'wall', fov: 28, spot: [0.6, 0.42] },
    { on: 'slow', fov: 28, spot: [0.56, 0.42] },
    { on: 'land', fov: 28, spot: [0.58, 0.4] },
    { on: 'click', fov: 28, spot: [0.46, 0.4] },
    { on: 'cut', fov: 30, spot: [0.36, 0.42] }
  ] as { on: 'kick' | 'sling' | 'wall' | 'slow' | 'land' | 'click' | 'cut'; fov: number; spot: [number, number] }[]
}

const at = (take: Take, on: (typeof K.keys)[number]['on']): number =>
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
const evened = (take: Take, n: number): V3 => {
  const first = at(take, 'kick')
  let sum: V3 = [0, 0, 0]
  for (let i = -K.even; i <= K.even; i++) sum = add(sum, ball(take, Math.max(first, n + i)))
  return mul(sum, 1 / (2 * K.even + 1))
}

// Where the lens stands on a frame.
export const eyeAt = (take: Take, n: number): V3 => {
  const kick = at(take, 'kick')
  const u = share(n, kick, at(take, 'slow'))
  const gone = 1 - Math.pow(1 - u, K.curve)
  const way = mix3(K.from, K.to, gone)
  const creep = mul(K.press, (n - kick) / Math.max(1, at(take, 'cut') - kick))
  const p = add(way, creep)
  return [p[0], Y2 + p[1], G2 + p[2]]
}

export const kickToClick2 = (take: Take, n: number): View => {
  const eye = eyeAt(take, n)
  let i = 0
  while (i < K.keys.length - 2 && n >= at(take, K.keys[i + 1]!.on)) i++
  const a = K.keys[i]!
  const b = K.keys[i + 1]!
  const k = smooth(share(n, at(take, a.on), at(take, b.on)))
  const fov = mix(a.fov, b.fov, k)
  const him = ball(take, n)
  const look = aim(eye, evened(take, n), mix(a.spot[0], b.spot[0], k), mix(a.spot[1], b.spot[1], k), fov)
  return { eye, at: look, fov, sharp: him, open: 0 }
}
