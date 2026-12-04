import type { Shape } from '../../stage/types'
import { BALL, floorZ, tierAt, APRON_Y, TIER_Y } from '../../table/layout'
import type { TableEvent } from '../../table/physics'
import { HEAT } from '../../table/show'
import { BURST } from '../../table/burst'

// A strike on the table: what was hit, how hard (1 soft, 2 hard, 3 in the frenzy) and what bursts out of it (0 sparks alone, 1 coins, 2 paper).
export interface Strike { id: string; hard: number; loot: number }

// `ring`: how many strikes the page keeps and draws at once. `seconds`: how long one is drawn. `each`: the numbers one strike takes in the ring (serial, second, x and y in balls, hard, loot, balls above the tier's floor). `gap`: the least seconds between two strikes on the same thing.
export const STRIKE = { ring: 14, seconds: 1.7, each: 7, gap: 0.05 }
// The ride on the highway and down its spiral, in the film: the rail pays out coins under the clear ball every `every` seconds; `ids` is the thing the strike names, by rail.
export const RUN = { every: 0.4, ids: { highway: 'street.highway', spiral: 'street.garage' } as Record<string, string>, name: 'rail-pay' }
// The camera's jolt for a strike by how hard it is, in the units of the page's shake, and how long a jolt lasts.
export const JOLT = { by: [0, 0, 0.5, 2.2], most: 2.6, decay: 0.07, hz: 27, last: 0.4 }
// The frenzy: from and to, in seconds of the scene; the speed of every throw in balls a second; the round of places the ball is sent to, one after each strike, in balls from the middle and down the tier (the low cup, a slingshot, an upper cup, the other slingshot and so on); `slow`: the share of that speed under which the ball has come off a dead wall and is thrown again; `gap`: the least seconds between two such throws; `cone`: the least share of a throw that must leave a face.
export const FRENZY = { from: 17.5, to: 19.8, speed: 36, round: [[0, 5.1], [-3.0, 6.25], [1.1, 3.2], [3.0, 6.25], [-1.1, 3.2], [3.0, 6.25], [0, 5.1], [-3.0, 6.25], [-1.1, 3.2], [3.0, 6.25], [1.1, 3.2], [-3.0, 6.25]], low: [0, 5.1], slow: 0.8, gap: 0.06, cone: 0.1 }

// The clear ball's run on the Street tier, in seconds of the scene: from and to, `last` from when its next throw off a stop on the right is into the firehouse, `home` the second it is in the firehouse's mouth; `low` is where on the tier the run is named from, in balls. The route itself is in routes.ts.
export const RIOT = { from: 22.5, to: 28.93, last: 28.45, home: 28.78, low: [0, 5.1] }

const HARD: Record<string, [number, number]> = {
  bumper: [2, 1], sling: [1, 0], 'drop-target': [2, 1], standup: [1, 2], 'ball-hit': [2, 0], 'scoop-kick': [2, 0], 'doors-slam': [2, 0], spinner: [1, 1], 'mom-save': [2, 0], 'ball-save': [1, 0], plunger: [2, 0], rebound: [3, 0], 'rail-pay': [1, 1]
}
const PAPER = ['office.cubicles', 'corporate.boardroom', 'corporate.note', 'office.inbox']

// `dry`: the buildings have stopped paying coins; paper still flies. `storm`: over 0 in the storm of four, when a steel ball on a cup throws out this loot.
export function strikeOf(e: TableEvent, frenzy: boolean, dry = false, storm = 0): Strike | null {
  if (e.name === BURST.name) return { id: e.id, hard: BURST.hard[(Math.max(1, e.ball) - 1) % BURST.hard.length]!, loot: BURST.loot }
  const h = HARD[e.name]
  if (!h) return null
  const paper = PAPER.some((p) => e.id.startsWith(p))
  const steel = e.ball > 0
  const pays = steel || e.name === 'rebound' ? 0 : paper ? 2 : frenzy ? 1 : e.name === 'scoop-kick' && e.id === 'street.firehouse' ? 1 : h[1]
  const loot = storm > 0 && steel && e.name === 'bumper' ? storm : dry && pays === 1 ? 0 : pays
  return { id: e.id, hard: steel ? 1 : frenzy && (e.name === 'bumper' || e.name === 'sling') ? 3 : h[0], loot }
}

export function noted(ring: number[] | undefined, t: number, e: TableEvent, k: Strike, lift = 0): number[] {
  const was = ring ?? []
  const serial = was.length > 0 ? was[was.length - STRIKE.each]! + 1 : 1
  const kept = was.slice(Math.max(0, was.length - (STRIKE.ring - 1) * STRIKE.each))
  return [...kept, serial, t, e.x, e.y, k.hard, k.loot, lift]
}

// How hot a strike is, 0 to 1: how many strikes of its run fell before it. A wait longer than `run` between two strikes counts the earlier ones for less, and for nothing from `seconds` on.
export function heatOf(ring: number[], i: number): number {
  let n = 0
  let share = 1
  for (let j = i; j >= STRIKE.each && share > 0; j -= STRIKE.each) {
    const wait = ring[j + 1]! - ring[j - STRIKE.each + 1]!
    share *= Math.max(0, Math.min(1, 1 - (wait - HEAT.run) / (HEAT.seconds - HEAT.run)))
    n += share
  }
  return Math.min(1, n / HEAT.full)
}

export function strikeShapes(ring: number[] | undefined, t: number): Shape[] {
  const out: Shape[] = []
  if (!ring) return out
  for (let i = 0; i + STRIKE.each <= ring.length; i += STRIKE.each) {
    const age = t - ring[i + 1]!
    if (age < 0 || age > STRIKE.seconds) continue
    const y = Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, ring[i + 3]!))
    const z = (floorZ(tierAt(y)) + ring[i + 6]!) * BALL
    out.push({ id: `fx.${ring[i]!}`, part: 'table-lights', kind: 'box', x: ring[i + 2]! * BALL, y: y * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [age, ring[i + 4]!, ring[i + 5]!, ring[i]!, heatOf(ring, i)] })
  }
  return out
}

export function strikeJolt(ring: number[] | undefined, t: number): { x: number; y: number } {
  let x = 0
  let y = 0
  if (!ring) return { x, y }
  for (let i = 0; i + STRIKE.each <= ring.length; i += STRIKE.each) {
    const age = t - ring[i + 1]!
    if (age < 0 || age > JOLT.last) continue
    const e = JOLT.by[ring[i + 4]!]! * Math.exp(-age / JOLT.decay)
    const turn = 6.283185307179586 * JOLT.hz * age + ring[i]! * 2.4
    x += e * Math.sin(turn)
    y += e * Math.cos(turn * 0.83)
  }
  const size = Math.hypot(x, y)
  const k = size > JOLT.most ? JOLT.most / size : 1
  return { x: x * k, y: y * k }
}
