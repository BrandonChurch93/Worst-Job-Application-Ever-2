import { it } from 'vitest'
import { STANDS } from '../p18/src/arena/solids'
import { SEAMS, PAGE } from '../p18/src/arena/layout'
it('x', () => {
  console.log(JSON.stringify(STANDS.map((s: any) => [s.id, s.kind, Math.round((s.box.x0 + s.box.x1) / 2), Math.round((s.box.y0 + s.box.y1) / 2), Math.round(s.box.x1 - s.box.x0), Math.round(s.box.y1 - s.box.y0), s.height ?? s.h ?? null])))
  const ends: Record<string, number> = {}
  for (const m of SEAMS) for (const p of [m.points[0]!, m.points[m.points.length - 1]!]) { const k = Math.round(p.x) + ',' + Math.round(p.y); ends[k] = (ends[k] ?? 0) + 1 }
  console.log(JSON.stringify(ends), PAGE)
  console.log(Object.keys(STANDS[0] as any))
})
