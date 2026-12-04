import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, lateShotAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { steelOn } from '../src/scenes/pinball/s04/table'
test('scan', () => {
  for (let n = 500; n <= 582; n += 1) {
    const v = lateViewAt(t, n)
    if (!v) { console.log('s29', n, 'no view'); continue }
    const q = t.ballAt(n)
    const h = seen(v, [q.x, q.y, q.z + 0.5] as any)
    let st = ''
    try { st = steelOn(n).map((s, i) => { if (!s) return ''; const p = seen(v, [s.x, s.y, s.z + 0.5] as any); return `steel${i + 1} at ${s.x.toFixed(1)} ${s.y.toFixed(1)} ${s.z.toFixed(1)} scr ${(p.x * 960).toFixed(0)} ${(p.y * 540).toFixed(0)} ball ${(p.ball * 540).toFixed(0)}` }).filter(Boolean).join('; ') } catch (e) { st = 'steel throws ' + String(e).slice(0, 60) }
    console.log('s29', n, lateShotAt(t, n)?.view, q.st, q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), 'he', (h.x * 960).toFixed(0), (h.y * 540).toFixed(0), 'ball', (h.ball * 540).toFixed(0), 'fov', v.fov.toFixed(1), '|', st)
  }
})
