import { at, ramp, within } from '../clock'
import type { Where } from '../contract'
import * as hero from './hero'
import { HIT, HULL, act, aimed, drawWith, ease, first, landing, leaned, opened, pointOf, rearThenSlam, rocket, whereOf, type Aim, type Blow, type Fire, type Flame, type Stance, type Stand } from '../kit/machine-acts'
import type { MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, ROUND TWO, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
const BLOWS: readonly Blow[] = [['slam', '25.3', '25.1'], ['swipe', '27.3'], ['slam', '30.3', '30.2'], ['slam', '30.3+'], ['slam', '30.4', undefined, '31.1']]
const him = whereOf(hero)
const SAG = { knee: 30, edge: 60 } as const

const stance = (asked: number): Stance => {
  const n = opened(asked)
  const p = leaned(n, BLOWS, him)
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
    ...p, old,
    turret: ease(ramp(n, '32.1', '32.2+')),
    states: { glass: 1, eye: n >= at('26.2+') ? 2 : 1, sag: sag * (1 - ease(ramp(n, '30.2', '30.2+'))) }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
// THE ROCKETS OF BAR 28, PLAIN STAND-INS: called on 28.2+, one lands where he knelt on 28.3 and three behind him on 28.3+, 28.4 and 28.4+. Until each
// lands its own red light lies on its place and grows.
const VOLLEY = { called: '28.2+', lands: ['28.3', '28.3+', '28.4', '28.4+'], behind: 9, high: 520, share: 1.6, alone: [[275, 517], [360, 640], [450, 430], [540, 560]] } as const
const fire: Fire = (n) => {
  const out: Flame[] = []
  const called = at(VOLLEY.called)
  if (n < called || n > at('29.1')) return out
  const pod = pointOf(stance(n), -70, 0, 190)
  VOLLEY.lands.forEach((beat, i) => {
    const lands = at(beat), he = him(i === 0 ? called : lands - VOLLEY.behind) ?? { x: VOLLEY.alone[i]![0], y: VOLLEY.alone[i]![1] }
    const to = { x: he.x, y: he.y, z: 0 }
    if (n < lands) out.push(landing(to, (n - called) / (lands - called), VOLLEY.share))
    rocket(n, pod, to, lands, VOLLEY.high, out)
  })
  return out
}
export const draw = drawWith(fire)
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
