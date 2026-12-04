import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, streetFlipper } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { steelAt, frameOf } from '../src/scenes/pinball/kit/standin-s04-take'
test('scan', () => {
  const nm = ['steelOut', 'shot4.4', 'kickBack', 'steelHit', 'lampsOut', 'steelHome', 'flipperOn', 'click2', 'catchHeld', 'shot4.5']
  for (const x of nm) { try { console.log('s32 name', x, t.frameOf(x), frameOf(x)) } catch (e) { console.log('s32 name', x, 'none') } }
  const pv = streetFlipper(), A = 25 * Math.PI / 180, tipDn = [pv[0] - 3 * Math.cos(A), pv[1] + 3 * Math.sin(A), pv[2] + 0.3], tipUp = [pv[0] - 3 * Math.cos(A), pv[1] - 3 * Math.sin(A), pv[2] + 0.3]
  for (let n = 498; n <= 540; n += 1) {
    const q = t.ballAt(n) as any
    const s = steelAt(1, n)
    const r = lateViewAt(t, n) as any
    const v = r ? (r.view ?? r) : null
    let extra = ''
    if (v) {
      const he = seen(v, [q.x, q.y, q.z + 0.5] as any)
      extra = '| eye ' + v.eye.map((x: number) => x.toFixed(2)).join(' ') + ' fov ' + v.fov.toFixed(1) + ' | he ' + (he.x * 960).toFixed(0) + ' ' + (he.y * 540).toFixed(0) + ' ball ' + (he.ball * 540).toFixed(0)
      const P = (p: any) => { const z = seen(v, p); return (z.x * 960).toFixed(0) + ',' + (z.y * 540).toFixed(0) }
      extra += ' | pivot ' + P([pv[0], pv[1], pv[2] + 0.3]) + ' tipDn ' + P(tipDn) + ' tipUp ' + P(tipUp)
      if (s) { const st = seen(v, [s.x, s.y, s.z + 0.5] as any); extra += ' | steel ' + (st.x * 960).toFixed(0) + ' ' + (st.y * 540).toFixed(0) + ' ball ' + (st.ball * 540).toFixed(0) }
    }
    console.log('s32', n, nm.filter((x) => { try { return t.frameOf(x) === n } catch { return false } }).join(' '), q.st, q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), '| steel', s ? s.x.toFixed(2) + ' ' + s.y.toFixed(2) + ' ' + s.z.toFixed(2) : 'none', extra)
  }
})
