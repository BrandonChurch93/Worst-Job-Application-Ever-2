import { railAt, railLength, railOf } from '../../table/layout'
import { smooth } from '../../stage/camera'
import { RAILS } from './pace'

type P = { x: number; y: number; z: number }

const whole = (g: number): P => {
  const h = railOf('highway')
  const c = railOf('spiral')
  const end = railLength(h)
  return g <= end ? railAt(h, Math.max(0, g)) : railAt(c, Math.min(railLength(c), g - end))
}

const soft = (g: number, step: number): P => {
  const out = { x: 0, y: 0, z: 0 }
  for (let k = -3; k <= 3; k++) {
    const p = whole(g + k * step)
    const w = (4 - Math.abs(k)) / 16
    out.x += p.x * w
    out.y += p.y * w
    out.z += p.z * w
  }
  return out
}

const stand = (c: P, from: P, to: P, back: number, up: number, ahead: number, lift: number): number[][] => {
  const d = Math.hypot(to.x - from.x, to.y - from.y) || 1
  const x = (to.x - from.x) / d
  const y = (to.y - from.y) / d
  return [[c.x - x * back, c.y - y * back, c.z + up], [c.x + x * ahead, c.y + y * ahead, c.z + lift]]
}

export const chase = (rail: string, s: number, back: { behind: number; up: number; aim: number; lift: number }, step: number): number[][] => {
  const k = RAILS.chase
  const g = rail === 'spiral' ? railLength(railOf('highway')) + s : s
  const a = stand(soft(g + k.lead, step), soft(g + k.lead - back.behind, step), soft(g + k.lead + back.aim, step), back.behind, back.up, back.aim, back.lift)
  const b = stand(soft(g, step), whole(g - k.coil.chord[0]!), whole(g + k.coil.chord[1]!), k.coil.back, k.coil.up, k.coil.ahead, k.coil.lift)
  const u = smooth(Math.max(0, Math.min(1, (g - k.from) / (k.to - k.from))))
  return a.map((p, i) => p.map((v, j) => v + (b[i]![j]! - v) * u))
}
