import { at, ramp, since, within } from '../clock'
import type { Where } from '../contract'
import { HIT, HULL, LEFT, OLD, act, along, beam, burst, ease, first, rearThenSlam, type Stance, type Stand, type Way } from '../kit/machine-acts'
import { machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, ROUND ONE, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
const WAY: Way = [['9.1', 1150, 560], ['15.3', 1150, 560], ['15.4', 1040, 565], ['16.4', 1040, 565], ['17.1', 916, 556]]
// The foot of the swept beam: the horseshoe of the old channel from its left end to its right (the director's rulings of 2:04 and 2:11 AM, December 4: five beats, on the fixed channel).
const SWEPT: Way = [['13.2', 601, 149], ['13.2+', 601, 149], ['13.3', 432, 283], ['13.4', 382, 679], ['14.1', 824, 1037], ['14.2', 1390, 959], ['14.2+', 1525, 699], ['14.3', 1523, 376]]
const round = (a: number): number => (a < -Math.PI / 2 ? a + 2 * Math.PI : a)

const stance = (n: number): Stance => {
  const p = along(n, WAY)
  const to = along(n, SWEPT)
  const aim = round(Math.atan2(to.y - p.y, to.x - p.x))
  const up = ease(ramp(n, '13.1', '13.2')) * (1 - ease(ramp(n, '14.3', '14.4')))
  const heading = LEFT + (aim - LEFT) * ease(ramp(n, '13.1', '13.2')) * (1 - ease(ramp(n, '15.2+', '15.4')))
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
    ...p, heading, old,
    turret: up,
    guns: within(n, '9.1', '10.1') ? burst(n, '9.1', '9.4+', heading) : undefined,
    big: fires ? beam(n, { ...p, heading }, to) : null,
    states: { glass: Math.min(1, Math.max(0, since(n, '10.3') / 4)), eye: within(n, '12.4', '13.2') ? 2 : 1 }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
