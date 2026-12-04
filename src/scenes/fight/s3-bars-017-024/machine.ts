import { at, ramp, since, within } from '../clock'
import type { Where } from '../contract'
import * as hero from './hero'
import { HIT, HULL, OLD, SPEAR, act, aimed, backed, leaned, opened, stepped, whereOf, type Aim, type Blow, type Stance, type Stand } from '../kit/machine-acts'
import { BORROWED, machineDraw, type MachinePose } from '../kit/machine-stand'

// FIGHT SCENE, THE WALK UP AND THE WAKING, the machine layer (the boss helper's cell). Places: the table of record, machine-places-v4.md.
const WAKE = { x: 275, y: 517 } as const
const BLOWS: readonly Blow[] = [['spear', '21.1', '20.1', '23.1']]
const him = whereOf(hero)
const NOTCHES = ['20.1', '20.2', '20.3', '20.4'] as const
const FALLS = SPEAR.lands - SPEAR.wound

const spear = (n: number): number | null => {
  if (n < at(NOTCHES[0])) return null
  if (n >= at('23.3+')) return null
  if (n >= at('23.1')) return SPEAR.lands + (SPEAR.from - SPEAR.lands) * ramp(n, '23.1', '23.3+')
  if (n >= at('21.1')) return SPEAR.lands
  if (n >= at('21.1') - FALLS) return SPEAR.lands + since(n, '21.1')
  let up = 0
  for (const b of NOTCHES) up += ramp(n, b, `${b}+`) / NOTCHES.length
  return SPEAR.from + (SPEAR.wound - SPEAR.from) * up
}

// AT REST BEFORE ITS WALK (17.1 to 18.2) it is no statue: it sinks on its legs and rises again, twice, and its eye comes round to him from the far
// wall. `planted` off: the sink is the frames of its own rising, and its feet drift with them, 15 to 18 pixels. On: the body sags on its own knees
// and the feet stay where they stand.
const REST = { from: '17.1', until: '18.2', dips: 2, deep: 0.6, planted: false, sag: 24, gaze: { until: '17.3', off: [-300, -260] } } as const
const swell = (n: number): number => (within(n, REST.from, REST.until) ? 1 - Math.cos(2 * Math.PI * REST.dips * ramp(n, REST.from, REST.until)) : 0)
const breath = (n: number): number | null => (!REST.planted && within(n, REST.from, REST.until) ? OLD.calm - (OLD.calm - BORROWED.low) * REST.deep * 0.5 * swell(n) : null)
const sagged = (n: number): number => (REST.planted ? REST.sag * 0.5 * swell(n) : 0)
const gazed = <S extends { x: number; y: number; him?: { x: number; y: number } }>(n: number, p: S): S => {
  if (!p.him || !within(n, REST.from, REST.gaze.until)) return p
  const u = ramp(n, REST.from, REST.gaze.until), k = u * u * (3 - 2 * u), fx = p.x + REST.gaze.off[0], fy = p.y + REST.gaze.off[1]
  return { ...p, him: { x: fx + (p.him.x - fx) * k, y: fy + (p.him.y - fy) * k } }
}

// THE POWER-UP (23.3+ to 24.2+): his burst throws the body back from him; it walks home before the round.
const THROWN = { on: '23.3+', far: 120, out: 10, home: ['24.2+', '24.4'] } as const

const stance = (asked: number): Stance => {
  const n = opened(asked)
  const p = gazed(n, backed(leaned(n, BLOWS, him, WAKE), THROWN.far * stepped(n, THROWN.on, THROWN.out, THROWN.home)))
  const back = n >= at('23.3+') ? OLD.recoil(0.5 * ramp(n, '23.3+', '23.4')) : null
  return { ...p, old: spear(n) ?? back ?? HIT.recoil(n, '21.4') ?? breath(n) ?? OLD.calm, states: { glass: 1, eye: n >= at('21.4') ? 2 : 1, sag: sagged(n) } }
}

// Where it stands and faces on an acted frame: the other layers read its parts from this through PLACES of the kit.
export const stand = (n: number): Stand => { const s = stance(n); return { x: s.x, y: s.y, heading: s.heading } }
// What its blow of the frame aims at and how far off him it lands, pixels on the page: for the measure of the hits.
export const aim = (n: number): Aim => aimed(n, BLOWS, him)
export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => act(n, m, stance(n), light)
export const spot: Where = (a) => { const s = stance(a.n); return { x: s.x, y: s.y, z: HULL.z } }
