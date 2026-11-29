import type { MachineState } from '../../table/physics'
import { GRAVITY } from '../../table/layout'

// The ball's path in the frenzy at the Office tier, in the film. `path`: 'ricochet' flies the ball along the route, 'round' is the path before order P1.
// `route`: where the ball's middle is at each strike, one after another, in balls from the middle and down the tier; the place the old path leaves the frenzy from comes last, by itself.
// `rise`: how much faster the ball is at the end of the route than at its start, as a share. `least` and `most`: the speeds, in balls a second, a leg is kept between.
// `held`: the strike the machine stands still on, by its place on the route, for how many seconds, and how far the arrow is turned out of the way the ball came, in radians. `beat`: the least seconds a leg takes, so that a cup has cooled when the ball comes back to it. `over`: how far past a place, in balls, the ball is aimed, so that it strikes there. `same`: a strike this near the place, in balls, has reached it; `tries`: after so many strikes elsewhere the next place is taken anyway.
// `floor`: below this line, in balls down the tier, a falling ball is turned back; `top`: a ball this near the top of the tier that no longer rises is thrown again; `out`: the boxes, by the cubicles and at the inbox, a ball is turned back from.
// `slow` and `gap`: a ball slower than this share of the speed, this long after the last strike, is thrown again. `speed`: what a cup and a slingshot throw at, at the start and at the end. `early`: how many steps before the frenzy the old path is run ahead.
export const RICOCHET = {
  path: 'ricochet' as 'ricochet' | 'round',
  route: [
    [-2.42, 6.95], [-2.06, 4.0], [-1.245, 5.21], [-2.06, 4.0], [-1.245, 5.21], [-2.06, 4.0], [-1.245, 5.21], [-2.06, 4.0], [-1.245, 5.21], [-2.06, 4.0], [-1.245, 5.21],
    [-2.42, 6.95], [2.6, 6.65], [2.06, 4.0], [1.245, 5.21], [2.06, 4.0], [1.245, 5.21], [2.06, 4.0], [1.245, 5.21], [2.06, 4.0], [1.245, 5.21], [2.06, 4.0], [1.245, 5.21],
    [2.6, 6.65], [-2.5, 6.85], [2.5, 6.85], [-2.5, 6.85], [2.5, 6.85], [-2.5, 6.85],
  ],
  rise: 0.2, least: 18, most: 62, beat: 0.046, over: 0.7, same: 1, tries: 3, floor: 7.9, top: 0.95, out: [[-7, 0, -3.45, 4.8], [3.75, 3.6, 7, 5.7]], slow: 0.55, gap: 0.05, speed: [30, 48], early: 2,
  held: { leg: 23, seconds: 4 / 60, turn: 0.9 },
}

// What the old path leaves behind for the new one: the second of its last strike in the frenzy, the machine after that step, the page's score numbers, that strike in the ring, the serial of the last strike before the frenzy, the leg of the route the ball is on and the strikes it has had elsewhere on it, whether that is the last leg, and what the page said on that step.
export interface Join { t: number; m: MachineState; score: number[]; fx: number[]; first: number; leg: number; tries: number; home: number; said: [string, number, number, boolean][] }

export function rampSpeed(t: number, from: number, to: number): number {
  const k = Math.max(0, Math.min(1, (t - from) / Math.max(1e-6, to - from)))
  return RICOCHET.speed[0]! + (RICOCHET.speed[1]! - RICOCHET.speed[0]!) * k
}

export function inBox(x: number, y: number): boolean {
  return RICOCHET.out.some((b) => x > b[0]! && y > b[1]! && x < b[2]! && y < b[3]!)
}

// The next throw on the route: from where the ball is, on leg `leg` with `tries` strikes elsewhere, with `left` seconds to be home. Gives the leg it is on now, the tries, the place to aim at and the seconds of the way; all places in balls from the middle and down the tier.
export function nextLeg(leg: number, tries: number, x: number, y: number, left: number, home: readonly number[]): { leg: number; tries: number; to: number[]; seconds: number; last: boolean } {
  const all = [...RICOCHET.route, home]
  let k = Math.min(leg, all.length - 1)
  let n = tries + 1
  if (k < all.length - 1 && (Math.hypot(all[k]![0]! - x, all[k]![1]! - y) < RICOCHET.same || tries >= RICOCHET.tries)) {
    k++
    n = 0
  }
  const p = all[k]!
  const d = Math.max(1e-6, Math.hypot(p[0]! - x, p[1]! - y))
  if (k === all.length - 1) return { leg: k, tries: n, to: [p[0]!, p[1]!], seconds: left, last: true }
  let whole = 0
  let rest = 0
  for (let i = 0; i < all.length; i++) {
    const far = i === 0 ? 0 : Math.hypot(all[i]![0]! - all[i - 1]![0]!, all[i]![1]! - all[i - 1]![1]!)
    whole += far
    if (i > k) rest += far
  }
  const u = Math.max(0, Math.min(1, 1 - (d + rest) / whole))
  const r = RICOCHET.rise
  const base = (whole / (r * Math.max(1e-6, left))) * Math.log((1 + r) / (1 + r * u))
  const speed = Math.max(RICOCHET.least, Math.min(RICOCHET.most, d / RICOCHET.beat, base * (1 + r * u)))
  const to = [p[0]! + ((p[0]! - x) / d) * RICOCHET.over, p[1]! + ((p[1]! - y) / d) * RICOCHET.over]
  return { leg: k, tries: n, to, seconds: (d + RICOCHET.over) / speed, last: false }
}

// The throw that reaches a place in so many seconds under the table's slope.
export function throwTo(x: number, y: number, tx: number, ty: number, seconds: number): number[] {
  return [(tx - x) / seconds, (ty - y) / seconds - 0.5 * GRAVITY * seconds]
}
