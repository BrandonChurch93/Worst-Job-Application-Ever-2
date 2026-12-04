import { test } from 'vitest'
import { tubeRide, pipeHome, PIPE } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
test('scan61', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  let was: any = null, wasEye: any = null
  for (let n = 680; n <= 694; n += 0.5) {
    const v = tubeRide(win, n) as any, q = win.ballAt(Math.min(693, n)), c = [q.x, q.y, q.z + 0.5] as any, s = seen(v, c), home = pipeHome(c[2])
    console.log('s61', n, 'he', q.x.toFixed(3), q.y.toFixed(3), 'way', (c[0] - home[0]).toFixed(3), (c[1] - home[1]).toFixed(3), 'eye', v.eye[0].toFixed(3), v.eye[1].toFixed(3), 'pic', (s.x * 960).toFixed(1), (s.y * 540).toFixed(1), was ? 'step ' + ((s.x - was.x) * 960).toFixed(1) + ' ' + ((s.y - was.y) * 540).toFixed(1) + ' lens ' + (v.eye[0] - wasEye[0]).toFixed(3) + ' ' + (v.eye[1] - wasEye[1]).toFixed(3) : '')
    was = s; wasEye = v.eye
  }
})
