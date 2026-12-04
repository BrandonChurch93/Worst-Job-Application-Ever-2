import { GRID, at, since } from '../clock'
import type { Where } from '../contract'
import * as hero from './hero'
import { HULL, act, aimed, leaned, opened, whereOf, type Aim, type Blow, type Stance, type Stand } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, THE HUSH, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
const WAKE = { x: 275, y: 517 } as const
const BLOWS: readonly Blow[] = []
const him = whereOf(hero)
const lit = (n: number, beat: string): number => (n >= at(beat) ? 1 : 0)

const stance = (asked: number): Stance => {
  const n = opened(asked)
  const p = leaned(n, BLOWS, him, WAKE)
  return { ...p, stage: 1, states: { glass: 0, core: 1, white: 1, eye: 2, burst: since(n, '35.1') / GRID.fps, bores: [lit(n, '43.1'), lit(n, '44.1'), lit(n, '45.1')] } }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
