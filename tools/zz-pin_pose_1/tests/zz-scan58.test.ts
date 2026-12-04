import { test } from 'vitest'
import { winRide, MOUTH, DOORWAY } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
test('scan58', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  const him = (n: number) => { const q = win.ballAt(n); return [q.x, q.y, q.z + 0.5] as any }
  const land = win.frameOf('winLand'), drain = win.frameOf('drainIn')
  console.log('s58 MOUTH', JSON.stringify(MOUTH))
  for (let n = 636; n <= drain + 2; n++) {
    const v = winRide(win, n) as any, he = him(n), s = seen(v, he)
    const top = seen(v, [DOORWAY[0], DOORWAY[1], him(land)[2] - 0.5 + 4] as any)
    const was = winRide(win, n - 1).eye as any
    console.log('s58', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), 'he', s.x.toFixed(3), s.y.toFixed(3), 'size', s.ball.toFixed(3), 'top', top.y.toFixed(3), top.ahead, 'crown', (s.y - s.ball / 2).toFixed(3), 'step', Math.hypot(v.eye[0] - was[0], v.eye[1] - was[1], v.eye[2] - was[2]).toFixed(3))
  }
})
