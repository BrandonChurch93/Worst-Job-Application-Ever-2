import { GRID, at, since } from '../clock'
import type { Spot, Where } from '../contract'
import * as hero from './hero'
import { HIT, HOT, HULL, PLACES, RED, WHITE, act, aimed, drawWith, last, leaned, pointOf, whereOf, type Aim, type Blow, type Fire, type Flame, type Stance, type Stand } from '../kit/machine-acts'
import type { MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, THE FRENZY, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
// The stab of 39.1 is not here: it comes down on its own deck, where he rides, and the borrowed stab lands 268 pixels ahead of the middle.
const BLOWS: readonly Blow[] = [['swipe', '36.2'], ['spear', '36.3'], ['swipe', '39.2'], ['spear', '39.3'], ['spear', '39.4'], ['swipe', '40.3'], ['swipe', '41.4']]
const him = whereOf(hero)
const lit = (n: number, beat: string): number => (n >= at(beat) ? 1 : 0)

const stance = (n: number): Stance => {
  const p = leaned(n, BLOWS, him)
  const old = last(
    HIT.recoil(n, '36.1'), HIT.swipe(n, '36.2'), HIT.spear(n, '36.3'), HIT.recoil(n, '36.4'),
    HIT.recoil(n, '38.3'),
    HIT.spear(n, '39.1'), HIT.swipe(n, '39.2'), HIT.spear(n, '39.3'), HIT.spear(n, '39.4'),
    HIT.swipe(n, '40.3'), HIT.recoil(n, '40.4'),
    HIT.swipe(n, '41.4')
  )
  return {
    ...p, old, stage: 1,
    states: { glass: 0, guard: false, core: 1, white: 1, eye: 2, burst: since(n, '35.1') / GRID.fps, bores: [lit(n, '35.2'), lit(n, '35.3'), lit(n, '35.4')] }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)

// THE THREE BEAMS OF THE BORES (37.1, 37.2, 37.3 to 37.4), PLAIN STAND-INS. One from the top bore over him, to the left far outer pillar; one low
// under him, to the left near inner pillar; the third takes him in the guard and stays on him till he throws it off on 37.4.
const PILLARS = { far: { x: 185, y: 372 }, near: { x: 563, y: 925 } } as const
const BORE = { tell: 6, held: 12, past: 1.25, wide: 16, core: 6, high: 150, low: 24, guard: 60, spark: 26 } as const
const shot = (n: number, from: Spot, to: Spot, on: number, off: number, out: Flame[]): void => {
  if (n >= on - BORE.tell && n < on) out.push({ kind: 'bar', from, to, wide: 2, colour: RED, k: 0.25 + 0.5 * ((n - on + BORE.tell) / BORE.tell) })
  if (n < on || n >= off) return
  const k = 1 - 0.5 * ((n - on) / (off - on))
  out.push({ kind: 'bar', from, to, wide: BORE.wide, colour: HOT, k: 0.7 * k, lamp: 2 }, { kind: 'bar', from, to, wide: BORE.core, colour: WHITE, k }, { kind: 'ball', at: from, r: BORE.spark, colour: WHITE, k })
}
const fire: Fire = (n) => {
  const out: Flame[] = []
  if (n < at('37.1') - BORE.tell || n >= at('37.4')) return out
  const s = stand(n), mouths = PLACES.bores(s)
  const past = (m: Spot, p: { x: number; y: number }, z: number): Spot => ({ x: m.x + (p.x - m.x) * BORE.past, y: m.y + (p.y - m.y) * BORE.past, z })
  shot(n, mouths[0]!, past(mouths[0]!, PILLARS.far, BORE.high), at('37.1'), at('37.1') + BORE.held, out)
  shot(n, mouths[2]!, past(mouths[2]!, PILLARS.near, BORE.low), at('37.2'), at('37.2') + BORE.held, out)
  const he = him(n), ahead = pointOf(s, 420, 0, BORE.guard)
  const guard: Spot = he ? { x: he.x, y: he.y, z: he.z } : ahead
  shot(n, mouths[1]!, guard, at('37.3'), at('37.4'), out)
  if (n >= at('37.3')) out.push({ kind: 'ball', at: guard, r: BORE.spark * 1.6, colour: HOT, k: 1, lamp: 0.6 })
  return out
}
export const draw = drawWith(fire)
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
