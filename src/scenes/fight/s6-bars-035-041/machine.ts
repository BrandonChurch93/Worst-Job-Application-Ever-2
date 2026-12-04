import { GRID, at, ramp, since } from '../clock'
import type { Where } from '../contract'
import { HIT, HULL, LEFT, act, along, ease, first, type Stance, type Stand, type Way } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, THE FRENZY, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v3.md.
const WAY: Way = [
  ['35.1', 1040, 550], ['35.4', 1040, 550], ['36.1', 1000, 565], ['36.2', 1060, 570], ['36.3', 1120, 575], ['36.4', 1215, 585],
  ['40.3', 1215, 585], ['40.4', 1420, 580],
  ['41.1+', 1420, 580], ['41.3', 1190, 602], ['41.4', 1150, 609]
]
const TURN = { far: (24 * Math.PI) / 180, near: (-32 * Math.PI) / 180 } as const
const lit = (n: number, beat: string): number => (n >= at(beat) ? 1 : 0)

const stance = (n: number): Stance => {
  const p = along(n, WAY)
  const turn = TURN.far * ease(ramp(n, '36.4+', '37.1')) * (1 - ease(ramp(n, '37.1+', '37.2'))) + TURN.near * ease(ramp(n, '37.1+', '37.2')) * (1 - ease(ramp(n, '37.2+', '37.3')))
  const old = first(
    HIT.recoil(n, '36.1'), HIT.swipe(n, '36.2'), HIT.spear(n, '36.3'), HIT.recoil(n, '36.4'),
    HIT.recoil(n, '38.3'),
    HIT.spear(n, '39.1'), HIT.swipe(n, '39.2'), HIT.spear(n, '39.3'),
    HIT.swipe(n, '40.3'), HIT.recoil(n, '40.4'),
    HIT.swipe(n, '41.4')
  )
  return {
    ...p, heading: LEFT + turn, old, stage: 1,
    states: { glass: 0, guard: false, core: 1, white: 1, eye: 2, burst: since(n, '35.1') / GRID.fps, bores: [lit(n, '35.2'), lit(n, '35.3'), lit(n, '35.4')] }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
