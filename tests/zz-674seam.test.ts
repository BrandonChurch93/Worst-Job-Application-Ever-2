import { test } from 'vitest'
import { SEAMS } from '../src/arena/layout'
import { HOLES } from '../src/arena/wounds/plan'
test('seams', () => {
  for (const s of SEAMS) { let step = 0; for (let i = 1; i < s.points.length; i++) step = Math.max(step, Math.hypot(s.points[i]!.x - s.points[i-1]!.x, s.points[i]!.y - s.points[i-1]!.y)); let near = Infinity; for (const p of s.points) near = Math.min(near, Math.hypot(p.x - 960, p.y - 650)); console.log('SEAM', s.id, 'pts', s.points.length, 'max step', step.toFixed(0), 'width', (s as any).width, 'nearest to hull', near.toFixed(0), 'first', s.points[0]) }
  for (const o of HOLES) { const px = o.x + 960, py = 540 - o.y; console.log('HOLE', o.id, o.kind, 'born', o.born, 'arena', o.x.toFixed(0), o.y.toFixed(0), 'r', o.r.toFixed(0), 'from hull', Math.hypot(o.x - (960 - 960), o.y - (540 - 650)).toFixed(0)) }
})
