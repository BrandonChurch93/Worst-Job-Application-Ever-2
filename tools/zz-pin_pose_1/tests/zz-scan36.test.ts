import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen, aim, mix, mix3, sub, unit, dot, type V3, type View } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  const roof = t.frameOf('windowsRoof'), land = t.frameOf('winLand'), dr = t.frameOf('drainIn')
  const flat = (c: V3): V3 => [c[0], c[1], -0.5]
  const e1 = (n: number, c: V3): View => lateViewAt(t, n) as View
  const lens = (n: number): View => { return lateViewAt(t, n) as View

    const q = t.ballAt(n) as any, c: V3 = [q.x, q.y, q.z + 0.5]
    if (n >= land) return e1(n, c)
    const old = lateViewAt(t, n) as View
    if (n <= roof - 2) return old
    const u = (n - (roof - 2)) / (land - (roof - 2)), k = u * u * (3 - 2 * u)
    const b = e1(land, c)
    const eye = mix3(old.eye, b.eye, k), fov = mix(old.fov, b.fov, k)
    const so = seen(old, c)
    return { eye, at: aim(eye, c, mix(so.x, 0.5, k), mix(so.y, 0.66, k), fov), fov }
  }
  let prev: View | null = null
  for (let n = roof - 4; n <= dr + 1; n++) {
    const q = t.ballAt(n) as any, c: V3 = [q.x, q.y, q.z + 0.5]
    const v = lens(n), s = seen(v, c)
    const d = unit(sub(v.at, v.eye))
    let turn = 0, went = 0
    if (prev) { turn = Math.acos(Math.min(1, dot(d, unit(sub(prev.at, prev.eye))))) * 180 / Math.PI; const m = sub(v.eye, prev.eye); went = Math.hypot(m[0], m[1], m[2]) }
    const hqT = seen(v, [10, 19.75, 3]), hqF = seen(v, [10, 19.75, -1])
    console.log('s36', n, n % 2 ? '' : 'FILM', 'he', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), '| eye', v.eye.map((x) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(0), '| he at', (s.x * 960).toFixed(0), (s.y * 540).toFixed(0), 'ball', (s.ball * 540).toFixed(0), s.ball.toFixed(3), '| lens turned', turn.toFixed(1), 'deg, went', went.toFixed(2), 'balls | HQ front middle x', (hqT.x * 960).toFixed(0), 'roof y', (hqT.y * 540).toFixed(0), 'foot y', (hqF.y * 540).toFixed(0))
    prev = v
  }
})
