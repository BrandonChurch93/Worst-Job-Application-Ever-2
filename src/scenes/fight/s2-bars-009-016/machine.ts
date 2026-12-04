import { at, ramp, since, within } from '../clock'
import type { Where } from '../contract'
import * as hero from './hero'
import { HIT, HULL, OLD, act, aimed, beam, burst, ease, first, leaned, rearThenSlam, sweptAt, whereOf, type Aim, type Blow, type Stance, type Stand } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, ROUND ONE, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
// The slam of 15.1 is not here: it is the ring's, on the table's place, and he is 405 pixels off.
const BLOWS: readonly Blow[] = [['swipe', '10.4'], ['swipe', '16.1']]
const him = whereOf(hero)

const stance = (n: number): Stance => {
  const p = leaned(n, BLOWS, him)
  const to = sweptAt(n)
  const up = ease(ramp(n, '13.1', '13.2')) * (1 - ease(ramp(n, '14.3', '14.4')))
  const fires = within(n, '13.2', '14.3')
  const rage = n < at('13.1+') ? ramp(n, '13.1', '13.1+') : 1 - ramp(n, '13.1+', '13.2')
  const old = fires ? OLD.calm : first(
    HIT.swipe(n, '10.4'),
    HIT.recoil(n, '12.4+'),
    within(n, '13.1', '13.2') ? OLD.rear(rage) : null,
    rearThenSlam(n, '14.4', '15.1'),
    HIT.swipe(n, '16.1')
  )
  return {
    ...p, old,
    turret: up,
    guns: within(n, '9.1', '10.1') ? burst(n, '9.1', '9.4+', p.him ? Math.atan2(p.him.y - p.y, p.him.x - p.x) : p.heading) : undefined,
    big: fires ? beam(n, p, to) : null,
    states: {
      glass: Math.min(1, Math.max(0, since(n, '10.3') / 4)), eye: within(n, '12.4', '13.2') ? 2 : 1,
      hover: n < at('10.3') ? ease(ramp(n, '10.1', '10.1+')) : 0,
      press: within(n, '10.2+', '10.3') ? Math.min(1, since(n, '10.2+') / 3) * (1 - ramp(n, '10.2+', '10.3')) : 0
    }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
