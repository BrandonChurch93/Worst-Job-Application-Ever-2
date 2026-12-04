import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, darkFrames } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
test('scan76', () => {
  console.log('s76 frames', JSON.stringify(darkFrames(t)), 'steelHit', t.frameOf('steelHit'), 'kickBack', t.frameOf('kickBack'))
  for (let n = 517; n <= 534; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, w = t.ballAt(n - 1) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), s = steelAt(1, n) as any, s0 = steelAt(1, n - 1) as any
    const vw = lateViewAt(t, n - 1) as any, hw = seen(vw, [w.x, w.y, w.z + 0.5] as any)
    const st = s ? seen(v, [s.x, s.y, s.z + 0.5] as any) : null
    const dx = q.x - w.x, dy = q.y - w.y, dz = q.z - w.z
    const dir = [v.at[0] - v.eye[0], v.at[1] - v.eye[1], v.at[2] - v.eye[2]], dw = [vw.at[0] - vw.eye[0], vw.at[1] - vw.eye[1], vw.at[2] - vw.eye[2]]
    const turn = Math.acos(Math.min(1, (dir[0] * dw[0] + dir[1] * dw[1] + dir[2] * dw[2]) / Math.hypot(...dir) / Math.hypot(...dw))) * 180 / Math.PI
    console.log('s76', n, 'he', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), q.st ?? '', 'speed', Math.hypot(dx, dy, dz).toFixed(2), 'dir', (Math.atan2(dx, -dy) * 180 / Math.PI).toFixed(0), 'dz', dz.toFixed(2), '| steel', s ? `${s.x.toFixed(2)} ${s.y.toFixed(2)} sp ${s0 ? Math.hypot(s.x - s0.x, s.y - s0.y).toFixed(2) : '?'} gap ${Math.hypot(s.x - q.x, s.y - q.y, s.z - q.z).toFixed(2)}` : 'none', '| pic he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), 'moved', Math.hypot((he.x - hw.x) * 960, (he.y - hw.y) * 540).toFixed(0), 'size', (he.ball * 540).toFixed(0), 'steel', st ? `${(st.x * 960).toFixed(0)} ${(st.y * 540).toFixed(0)}` : '-', 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), 'turn', turn.toFixed(2))
  }
})
