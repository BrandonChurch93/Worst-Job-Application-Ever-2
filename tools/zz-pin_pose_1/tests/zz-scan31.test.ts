import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, DOORS_TOP } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { FLIP, MID, table } from '../src/table/layout'
test('scan', () => {
  const c = t.ballAt(t.frameOf('click3'))
  let best: any = null
  for (const f of table.flippers) { const d = Math.hypot(f.pivot[0] - c.x, f.pivot[1] - c.y); if (!best || d < best.d) best = { f, d } }
  const pv = best.f.pivot, dir = pv[0] < c.x ? 1 : -1
  console.log('s31 flipper', best.f.id, pv, 'he', c.x.toFixed(2), c.y.toFixed(2), c.z.toFixed(2), 'MID', MID, 'len', FLIP.length)
  const a = 25 * Math.PI / 180
  const tipUp = [pv[0] + dir * FLIP.length * Math.cos(a), pv[1] - FLIP.length * Math.sin(a), c.z + 0.2]
  const tipDn = [pv[0] + dir * FLIP.length * Math.cos(a), pv[1] + FLIP.length * Math.sin(a), c.z + 0.2]
  for (let n = t.frameOf('shot4.5') - 2; n <= t.frameOf('s05') + 6; n += 1) {
    const q = t.ballAt(n)
    const r = lateViewAt(t, n) as any; if (!r) continue
    const v = r.view ?? r
    const P = (p: any) => { const s = seen(v, p); return (s.x * 960).toFixed(0) + ',' + (s.y * 540).toFixed(0) }
    const he = seen(v, [q.x, q.y, q.z + 0.5] as any)
    const names = ['shot4.5', 'doorLit', 'windUp', 'click3', 's05'].filter((x) => t.frameOf(x) === n).join(' ')
    console.log('s31', n, names, '| eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), 'ball', (he.ball * 540).toFixed(0), (he.ball).toFixed(3), '| doorTop', P(DOORS_TOP), '| pivot', P([pv[0], pv[1], c.z + 0.2]), 'tipUp', P(tipUp), 'tipDn', P(tipDn))
  }
})
