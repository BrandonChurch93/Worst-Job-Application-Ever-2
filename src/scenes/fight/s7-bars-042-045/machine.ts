import { GRID, at, ramp, since } from '../clock'
import type { Where } from '../contract'
import * as hero from './hero'
import { BORES, HULL, act, aimed, backed, leaned, mix, opened, stepped, whereOf, type Aim, type Blow, type Stance, type Stand } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, THE HUSH, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
const WAKE = { x: 275, y: 517 } as const
const BLOWS: readonly Blow[] = []
const him = whereOf(hero)
const lit = (n: number, beat: string): number => (n >= at(beat) ? 1 : 0)
// THE FLINCH on "I have" (45.1): the body starts back from him once and comes home through the bar, its three bores growing brighter to 46.1.
const FLINCH = { on: '45.1', far: 132, out: 4, home: ['45.1+', '45.3'] } as const

const stance = (asked: number): Stance => {
  const n = opened(asked)
  const p = backed(leaned(n, BLOWS, him, WAKE), FLINCH.far * stepped(n, FLINCH.on, FLINCH.out, FLINCH.home))
  const hot = mix(1, BORES.full, ramp(n, FLINCH.on, '46.1'))
  return { ...p, stage: 1, states: { glass: 0, core: 1, white: 1, eye: 2, burst: since(n, '35.1') / GRID.fps, bores: [lit(n, '43.1') * hot, lit(n, '44.1') * hot, lit(n, '45.1') * hot] } }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
