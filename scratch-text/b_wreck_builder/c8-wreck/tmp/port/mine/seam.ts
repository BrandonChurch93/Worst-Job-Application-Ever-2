// Where the lava's light comes from for a piece that lies on cold floor: the nearest seam between two slabs (the arena helper's layout), in the arena's frame.
// (The Builder, 1:02 AM MT, December 1, on the blocks at 8500: the orange at their foot "must be light from the trench: strongest on faces that look at the trench,
// falling off with distance, none on faces turned away".) Numbers only; nothing here draws.
import { PAGE, SLABS } from '../layout'

// reach: px from a seam at which its light on a piece has fallen to half; far: px past which there is none.
export const SEAM = { reach: 70, far: 260 } as const

export interface SeamWay { x: number; y: number; far: number }
// The way from a place on a slab (arena frame) to the nearest point of that slab's seams (a unit vector, arena frame) and how far it is, px.
// A slab with no seam side, or a place past `far` of every seam: no way and far = Infinity.
export function seamWay(x: number, y: number, slab: number): SeamWay {
  const s = SLABS[slab]
  const none = { x: 0, y: 0, far: Infinity }
  if (!s) return none
  const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
  let best = Infinity, bx = 0, by = 0
  const o = s.outline
  for (let i = 0; i < o.length; i++) {
    if (!s.open[i]) continue
    const a = o[i]!, b = o[(i + 1) % o.length]!
    const vx = b.x - a.x, vy = b.y - a.y
    const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / Math.max(1e-6, vx * vx + vy * vy)))
    const qx = a.x + vx * t, qy = a.y + vy * t
    const d = Math.hypot(qx - px, qy - py)
    if (d < best) { best = d; bx = qx - px; by = qy - py }
  }
  if (best > SEAM.far) return none
  const m = Math.max(1e-6, best)
  // (page y runs down, the arena's up)
  return { x: bx / m, y: -by / m, far: best }
}
// The share of a seam's light that reaches a piece this far from it.
export const seamLight = (far: number): number => (far >= SEAM.far ? 0 : (1 / (1 + (far / SEAM.reach) ** 2)) * (1 - far / SEAM.far))
