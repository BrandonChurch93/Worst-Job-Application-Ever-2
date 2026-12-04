import { GRID, at, ramp, since } from '../clock'
import type { Spot, Where } from '../contract'
import { HIT, HULL, LEFT, OLD, act, along, first, pointOf, type Stance, type Stand, type Way } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, THE FINISH, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v2.md.
const WAY: Way = [
  ['46.1', 1070, 625], ['49.4', 1070, 625], ['50.1', 1020, 635], ['50.2', 1020, 635], ['50.3', 970, 645], ['50.4', 920, 655], ['50.4+', 870, 665],
  ['52.1', 870, 665], ['52.4', 1700, 501], ['53.1', 1740, 493], ['53.2', 1770, 487], ['53.3', 1790, 483], ['54.1', 1800, 481]
]
const LAMPS = { seams: 2 } as const

const stance = (n: number): Stance => {
  const p = along(n, WAY)
  const old = first(n >= at('53.3') ? OLD.fall(ramp(n, '53.3', '54.1')) : null, HIT.recoil(n, '46.1'), HIT.recoil(n, '49.3'), HIT.recoil(n, '52.1'), HIT.recoil(n, '52.4'), HIT.recoil(n, '53.1'), HIT.recoil(n, '53.2'))
  const seams = n >= at('51.4') ? LAMPS.seams : 1
  return {
    ...p, heading: LEFT, old, stage: 1, hidden: n >= at('54.1'), him: { x: 275, y: 517 },
    states: { glass: 0, core: 1, white: 1, eye: 2, burst: since(n, '35.1') / GRID.fps, bores: [1, 1, 1], lamps: [seams, seams, seams, seams, seams] }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return a.n >= at('54.1') ? null : { x: s.x, y: s.y, z: HULL.z } }
// The mouths of the three bores, top to bottom of the page as it faces left: page pixels and pixels over the floor.
export const bores = (n: number): Spot[] => { const s = stance(n); return [-1, 0, 1].map((k) => pointOf(s, HULL.bores.fore, k * HULL.bores.side, HULL.bores.z)) }
