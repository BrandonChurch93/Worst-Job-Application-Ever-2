import { CANNON, FEET, HIPS, HULL } from '../look1/numbers'
import { K } from '../look1/pose'
import { bossPlaceAt } from './act'

export const BODY = {
  risen: 146,
  spread: 0.36,
  hull: [-HULL.hx, HULL.hx, -HULL.hy, HULL.hy, HULL.belly, HULL.top + HULL.tall],
  helm: [150, 395, -122, 122, 205, 472],
  round: [[CANNON.pivotX + CANNON.breech[0], CANNON.pivotX + CANNON.breech[1], CANNON.r.breech], [CANNON.pivotX + CANNON.ribs[0], CANNON.pivotX + CANNON.ribs[1], CANNON.r.ribs]]
} as const

const own = (frame: number, x: number, y: number): { fwd: number; left: number } => {
  const at = bossPlaceAt(frame), c = Math.cos(at.heading), s = Math.sin(at.heading), dx = (x - at.x) / K, dy = (y - at.y) / K
  return { fwd: dx * c + dy * s, left: dx * s - dy * c }
}

export function hullTopAt(frame: number, x: number, y: number): number | null {
  const p = own(frame, x, y), B = BODY
  if (p.fwd >= B.helm[0] && p.fwd <= B.helm[1] && Math.abs(p.left) <= B.helm[3]) return (B.helm[5] + B.risen) * K
  for (const [from, to, r] of B.round) if (p.fwd >= from && p.fwd <= to && Math.abs(p.left) < r) return (CANNON.z + Math.sqrt(r * r - p.left * p.left) + B.risen) * K
  if (p.fwd >= B.hull[0] && p.fwd <= B.hull[1] && Math.abs(p.left) <= B.hull[3]) return (B.hull[5] + B.risen) * K
  return null
}

export function feetAt(frame: number): { x: number; y: number }[] {
  const at = bossPlaceAt(frame), c = Math.cos(at.heading), s = Math.sin(at.heading)
  return FEET.map((f, i) => {
    const h = HIPS[i]!, fwd = (f[0] + (f[0] - h[0]) * BODY.spread) * K, left = (f[1] + (f[1] - h[1]) * BODY.spread) * K
    return { x: at.x + fwd * c + left * s, y: at.y + fwd * s - left * c }
  })
}
