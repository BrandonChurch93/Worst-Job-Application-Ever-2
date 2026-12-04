import { at, ramp, within } from '../clock'
import type { Where } from '../contract'
import { HIT, HULL, LEFT, OLD, act, along, ease, first, rearThenSlam, type Stance, type Stand, type Way } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, ROUND TWO, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v2.md.
const WAY: Way = [['25.1', 700, 535], ['26.3', 700, 535], ['26.3+', 750, 537], ['26.4', 750, 537], ['26.4+', 800, 540], ['31.3', 800, 540], ['31.4', 1040, 550]]
const SAG = { knee: 30, edge: 60 } as const

const stance = (n: number): Stance => {
  const p = along(n, WAY)
  const old = first(
    rearThenSlam(n, '25.1', '25.3'),
    HIT.recoil(n, '26.2+'), HIT.recoil(n, '26.3'), HIT.recoil(n, '26.3+'), HIT.recoil(n, '26.4'), HIT.recoil(n, '26.4+'),
    HIT.swipe(n, '27.3'),
    HIT.recoil(n, '29.1'), HIT.recoil(n, '29.1+'), HIT.recoil(n, '29.3'),
    HIT.recoil(n, '30.1'),
    within(n, '30.2', '30.3') ? rearThenSlam(n, '30.2', '30.3') : null,
    HIT.slam(n, '30.3+'), HIT.slam(n, '30.4'),
    HIT.recoil(n, '31.3'), HIT.recoil(n, '32.3')
  )
  const sag = SAG.knee * ease(ramp(n, '29.3', '29.3+')) + (SAG.edge - SAG.knee) * ease(ramp(n, '29.4', '29.4+'))
  return {
    ...p, heading: LEFT, old,
    turret: ease(ramp(n, '32.1', '32.2+')),
    states: { glass: 1, eye: n >= at('26.2+') ? 2 : 1, sag: sag * (1 - ease(ramp(n, '30.2', '30.2+'))) }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
