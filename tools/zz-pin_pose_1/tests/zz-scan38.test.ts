import { it } from 'vitest'
import { take } from '../src/scenes/pinball/kit/lens/take'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { DOORWAY, DOORS_TOP, lateViewAt } from '../src/scenes/pinball/kit/lens/late'
it('s38', () => {
  const px = (s: any) => `${(s.x * 960).toFixed(0)},${(s.y * 540).toFixed(0)}`
  console.log('z38 doorway', DOORWAY, DOORS_TOP)
  for (let n = 606; n <= 648; n++) {
    const b = take.ballAt(n), p: [number, number, number] = [b.x, b.y, b.z + 0.5]
    const v = lateViewAt(take, n)!, s = seen(v, p)
    const up = Math.asin((v.eye[2] - p[2]) / Math.hypot(v.eye[0] - p[0], v.eye[1] - p[1], v.eye[2] - p[2])) * 180 / Math.PI
    console.log('z38', n, 'he', b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), '| at', px(s), 'ball', s.ball.toFixed(3), 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(0), 'up', up.toFixed(0))
  }
})
