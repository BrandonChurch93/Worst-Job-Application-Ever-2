import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, SHOULDER, DOORS_TOP, DOORWAY, streetFlipper } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { FLIP } from '../src/table/layout'
test('scan53', () => {
  const S = SHOULDER as any, keep = { ...S }
  const pv = streetFlipper(), L = FLIP.length
  const pts: number[][] = []
  for (const ang of [25, -25]) { const a = (ang * Math.PI) / 180, tip = [pv[0] - L * Math.cos(a), pv[1] + L * Math.sin(a)]
    for (let k = 0; k < 12; k++) { const b = (k * Math.PI) / 6; for (const z of [pv[2], pv[2] + 0.55]) { pts.push([pv[0] + 0.4 * Math.cos(b), pv[1] + 0.4 * Math.sin(b), z]); pts.push([tip[0]! + 0.26 * Math.cos(b), tip[1]! + 0.26 * Math.sin(b), z]) } } }
  const V: Record<string, any> = { now: {} }
  for (const k of Object.keys(V)) {
    Object.assign(S, keep, V[k])
    for (const n of [536,537,538,540,542,544, 546,548,550,552, 554,556,558, 560, 561,562,563, 564,565, 566, 568,570]) {
      const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), top = seen(v, DOORS_TOP as any), door = seen(v, DOORWAY as any)
      let mx = -9, my = -9, mn = 9; for (const p of pts) { const s = seen(v, p as any); mx = Math.max(mx, s.x); my = Math.max(my, s.y); mn = Math.min(mn, s.x) }
      console.log('s53', k, n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', he.x.toFixed(3), he.y.toFixed(3), he.ball.toFixed(3), '| doortop', top.y.toFixed(3), 'door', door.x.toFixed(3), door.y.toFixed(3), '| flip x', mn.toFixed(3), mx.toFixed(3), 'maxy', my.toFixed(3))
    }
  }
  Object.assign(S, keep)
})
