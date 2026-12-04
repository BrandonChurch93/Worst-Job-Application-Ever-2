import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  for (let n = 600; n <= 660; n += 1) {
    const q = t.ballAt(n)
    const r = lateViewAt(t, n) as any; if (!r) continue
    const v = r.view ?? r
    const he = seen(v, [q.x, q.y, q.z + 0.5] as any), d = seen(v, [10, 19.75, -0.25] as any)
    console.log('s30', n, q.st, q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), '| eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), 'ball', (he.ball * 540).toFixed(0), '| door', (d.x * 960).toFixed(0), (d.y * 540).toFixed(0), '| posts', [[10.05, 41.25, -1.5], [11.5, 41.25, -1.5]].map((p) => { const q2 = seen(v, p as any); return v.eye[1] > 41.25 ? (q2.x * 960).toFixed(0) : 'past' }).join(' '))
  }
})
import { railOf } from '../src/scenes/pinball/kit/path'
test('rail', () => { try { console.log('s30 rail', JSON.stringify((railOf as any)('chute.office').points.map((p: number[]) => p.map((x) => +x.toFixed(2))))) } catch (e) { console.log('s30 rail err', String(e)) } })
