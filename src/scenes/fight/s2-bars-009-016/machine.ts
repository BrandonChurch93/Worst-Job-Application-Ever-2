import { at, ramp, since, within } from '../clock'
import type { Spot, Where } from '../contract'
import * as hero from './hero'
import { HIT, HULL, OLD, RED, act, aimed, beam, burst, drawWith, ease, first, landing, leaned, mix, opened, pointOf, rearThenSlam, rocket, sweptAt, whereOf, type Aim, type Blow, type Fire, type Flame, type Stance, type Stand } from '../kit/machine-acts'
import type { MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, ROUND ONE, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
// The slam of 15.1 is not here: it is the ring's, on the table's place, and he is 405 pixels off.
const BLOWS: readonly Blow[] = [['swipe', '10.4'], ['swipe', '16.1']]
const him = whereOf(hero)

const stance = (asked: number): Stance => {
  const n = opened(asked)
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
      press: within(n, '10.2+', '10.3') ? Math.min(1, since(n, '10.2+') / 3) * (1 - ramp(n, '10.2+', '10.3')) : 0
    }
  }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)

// THE ROCKETS AND THEIR MARKS (11.1 to 12.4+), PLAIN STAND-INS. Twelve marks bloom round him where he lies, three at a time; four rockets land on 11.4
// and four on 11.4+; the last four marks slide after him, climb onto the machine and take its own four rockets on 12.3, 12.3+, 12.4 and 12.4+.
const FLAT = { x: 1000, y: 640 } as const
const MARK = { less: 0.55, round: 150, live: 46, high: 420, own: 560, gone: '17.1' } as const
const BLOOMS = ['11.1', '11.1+', '11.2', '11.2+'] as const
const VOLLEYS = ['11.4', '11.4+'] as const
const OWN = ['12.3', '12.3+', '12.4', '12.4+'] as const
const SEATS = [[154, 0, 236], [118, 0, 240], [92, 78, 172], [92, -78, 172]] as const
const lain = (): { x: number; y: number } => him(at('11.1')) ?? FLAT
const fire: Fire = (n) => {
  const out: Flame[] = []
  if (n < at('11.1')) return out
  const until = at(MARK.gone)
  const c = lain(), s = stand(n), pod = pointOf(s, -70, 0, 190)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI, home: Spot = { x: c.x + Math.cos(a) * MARK.round, y: c.y + Math.sin(a) * MARK.round * 0.8, z: 0 }
    const bloom = at(BLOOMS[i % 4]!)
    const set = i % 3, j = (i - 2) / 3
    if (set < 2) {
      const lands = at(VOLLEYS[set]!)
      if (n < lands && n >= bloom) out.push(landing(home, (n - bloom) / (lands - bloom)))
      rocket(n, pod, home, lands, MARK.high, out, until)
      continue
    }
    const he = him(n) ?? { x: mix(c.x, s.x - 190, ramp(n, '11.4', '12.2')), y: mix(c.y, s.y, ramp(n, '11.4', '12.2')) }
    const under: Spot = { x: he.x + Math.cos(a) * MARK.live, y: he.y + Math.sin(a) * MARK.live * 0.8, z: 0 }
    const seat = pointOf(s, SEATS[j]![0], SEATS[j]![1], SEATS[j]![2])
    const slid = ease(ramp(n, '11.4+', '12.1')), up = ease(ramp(n, '12.2+', '12.3'))
    const on: Spot = { x: mix(mix(home.x, under.x, slid), seat.x, up), y: mix(mix(home.y, under.y, slid), seat.y, up), z: mix(0, seat.z, up) }
    const lands = at(OWN[j]!)
    if (n < lands && n >= bloom) out.push(landing(on, (n - bloom) / (lands - bloom), 1 - MARK.less * up))
    rocket(n, { x: pod.x, y: pod.y, z: pod.z }, seat, lands, MARK.own, out, until)
  }
  return out
}
export const draw = drawWith(fire)
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
