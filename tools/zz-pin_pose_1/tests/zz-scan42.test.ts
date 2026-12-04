import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, DOORS_TOP } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan42', () => {
  const f = (name: string) => t.frameOf(name)
  for (const [lo, hi] of [[f('click3') - 2, f('rampThrow') + 1], [f('window.1') - 4, f('windowsRoof') + 1]] as [number, number][]) {
    let was: any = null
    for (let n = lo; n <= hi; n++) {
      const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), top = seen(v, DOORS_TOP as any)
      const dir = (w: any) => { const d = [w.at[0] - w.eye[0], w.at[1] - w.eye[1], w.at[2] - w.eye[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map((x: number) => x / l) }
      const turn = was ? (Math.acos(Math.min(1, dir(v).reduce((s: number, x: number, i: number) => s + x * dir(was)[i], 0))) * 180) / Math.PI : 0
      console.log('s42', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), 'mv', was ? Math.hypot(v.eye[0] - was.eye[0], v.eye[1] - was.eye[1], v.eye[2] - was.eye[2]).toFixed(3) : '-', 'turn', turn.toFixed(2), '| he', he.x.toFixed(3), he.y.toFixed(3), he.ball.toFixed(3), 'hex', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), '| top', top.x.toFixed(3), top.y.toFixed(3))
      was = v
    }
  }
})
