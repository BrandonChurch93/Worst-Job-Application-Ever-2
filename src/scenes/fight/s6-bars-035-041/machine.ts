import { GRID, at, since } from '../clock'
import type { Where } from '../contract'
import * as hero from './hero'
import { HIT, HULL, act, aimed, last, leaned, whereOf, type Aim, type Blow, type Stance, type Stand } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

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
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
