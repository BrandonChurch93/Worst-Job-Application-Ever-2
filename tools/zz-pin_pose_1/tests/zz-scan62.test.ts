import { test } from 'vitest'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
test('scan62', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  for (let n = 558; n <= 575; n++) {
    const v = lateViewAt(win, n) as any, q = win.ballAt(n), he = seen(v, [q.x, q.y, q.z + 0.5] as any)
    const foot = seen(v, [10, 38.65, -3] as any), top = seen(v, [10, 37.55, -2] as any)
    const r = he.ball * 540 / 2, px = (s: any) => `${(s.x * 960).toFixed(0)},${(s.y * 540).toFixed(0)}`
    const d = (s: any) => (Math.hypot(s.x * 960 - he.x * 960, s.y * 540 - he.y * 540) / r).toFixed(2)
    console.log('s62', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), 'he', px(he), 'r', r.toFixed(0), 'at', q.x.toFixed(2), q.y.toFixed(2), '| foot', px(foot), d(foot) + 'r', 'top', px(top), d(top) + 'r', 'plate tall', ((foot.y - top.y) * 540).toFixed(0), 'wide(1 ball)', (foot.ball * 540).toFixed(0))
  }
})
