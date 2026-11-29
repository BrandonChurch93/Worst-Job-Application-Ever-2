import type { Shape } from '../../stage/types'
import { APRON_Y, BALL, table, tierAt, TIER_Y } from '../../table/layout'
import { CHAIN, HEAT, HELD, TRAIL, waveAt } from '../../table/show'
import { STRIKE } from './strikes'

// The arrow inside the ball is shaken by every strike of a frenzy: how far, how many times a second, and for how long.
export const RATTLE = { by: 0.22, hz: 13, seconds: 0.16 }

// The strikes the page keeps, as the light show reads them: x, y, age, hard, four numbers each, in balls and seconds.
export function strikesAt(ring: number[] | undefined, t: number): number[] {
  const out: number[] = []
  if (!ring) return out
  for (let i = 0; i + STRIKE.each <= ring.length; i += STRIKE.each) {
    const age = t - ring[i + 1]!
    if (age >= 0 && age <= STRIKE.seconds) out.push(ring[i + 2]!, ring[i + 3]!, age, ring[i + 4]!)
  }
  return out
}

// How hot a strike is, 0 to 1: how many strikes fell just before it.
export function heatOf(ring: number[], i: number): number {
  let n = 0
  for (let j = 0; j < i; j += STRIKE.each) if (ring[i + 1]! - ring[j + 1]! <= HEAT.seconds) n++
  return Math.min(1, n / HEAT.full)
}

// The trail of the clear ball in a frenzy: from the ball back through the places it was last struck, as one shape whose `v` is the points in page pixels, three numbers each.
export function trailShape(ring: number[] | undefined, t: number, x: number, y: number, z: number): Shape | null {
  if (!ring) return null
  const pts = [x * BALL, y * BALL, z]
  let left = TRAIL.long
  let px = x
  let py = y
  for (let i = ring.length - STRIKE.each; i >= 0 && left > 0 && pts.length < TRAIL.points * 3; i -= STRIKE.each) {
    if (t - ring[i + 1]! > TRAIL.seconds || ring[i + 4]! < 3) break
    const qx = ring[i + 2]!
    const qy = ring[i + 3]!
    const d = Math.hypot(qx - px, qy - py)
    if (d < 1e-3) continue
    const k = Math.min(1, left / d)
    px += (qx - px) * k
    py += (qy - py) * k
    left -= d
    pts.push(px * BALL, py * BALL, z)
  }
  if (pts.length < 6) return null
  return { id: 'show.trail', part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: pts }
}

// The light show on the shapes the machine has drawn: a strike's wave lights the floor windows it passes, and in a frenzy the tier's other cups fire in a chain.
export function showOn(shapes: Shape[], ring: number[] | undefined, t: number): void {
  if (!ring || ring.length === 0) return
  const strikes = strikesAt(ring, t)
  if (strikes.length === 0) return
  const cups = new Map<string, number>()
  for (let i = 0; i + STRIKE.each <= ring.length; i += STRIKE.each) {
    const age = t - ring[i + 1]!
    if (ring[i + 4]! < 3 || age < 0 || age > CHAIN.seconds || ring[i]! % CHAIN.every !== 0) continue
    const k = tierAt(Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, ring[i + 3]!)))
    const tier = table.bumpers.filter((b) => b.tier === k).sort((a, b) => Math.hypot(a.c[0] - ring[i + 2]!, a.c[1] - ring[i + 3]!) - Math.hypot(b.c[0] - ring[i + 2]!, b.c[1] - ring[i + 3]!))
    tier.forEach((b, j) => {
      const since = age - CHAIN.gap * (j + 1)
      if (since >= 0) cups.set(`bumper.${b.id}`, Math.min(cups.get(`bumper.${b.id}`) ?? 9, since))
    })
  }
  for (const s of shapes) {
    if (s.id.startsWith('insert.')) {
      const level = waveAt(strikes, (s.x + s.w / 2) / BALL, (s.y + s.h / 2) / BALL)
      if (level > (s.v?.[0] ?? 0)) s.v = [level, ...(s.v ?? [0]).slice(1)]
    } else if (cups.has(s.id)) {
      const since = cups.get(s.id)!
      if (since < (s.v?.[0] ?? 9)) s.v = [since, ...(s.v ?? [9]).slice(1)]
    }
  }
}

// The ring of the held instant: where the ball stood still, as one shape whose `v` is how far through its life the ring is, 0 to 1, and whether the machine still stands.
export function ringShape(still: number[], t: number, z: number): Shape | null {
  const age = t - still[1]!
  if (age < 0 || age >= HELD.seconds) return null
  return { id: 'show.ring', part: 'table-lights', kind: 'box', x: still[4]! * BALL, y: still[5]! * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [age / HELD.seconds, still[3] === 0 ? 1 : 0] }
}
