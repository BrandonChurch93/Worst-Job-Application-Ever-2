import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { pipeHome, PIPE, tubeRide } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  const thu = { eye: PIPE.eye, at: PIPE.at, fov: PIPE.fov, sharp: PIPE.at, open: 0 } as any
  for (const n of [716, 717, 718, 719, 720]) {
    const q = t.ballAt(n)
    const lo = seen(thu, [q.x, q.y, q.z] as any), mid = seen(thu, [q.x, q.y, q.z + 0.5] as any)
    const v = tubeRide(t, n)
    console.log('s28', n, q.st, q.x.toFixed(3), q.y.toFixed(3), q.z.toFixed(3), 'Thursday lens: z as middle', (lo.x * 960).toFixed(1), (lo.y * 540).toFixed(1), 'ball', (lo.ball * 540).toFixed(1), '| z+0.5 as middle', (mid.x * 960).toFixed(1), (mid.y * 540).toFixed(1), 'ball', (mid.ball * 540).toFixed(1), '| my eye', v.eye.map((x) => x.toFixed(3)).join(' '))
  }
  console.log('s28 home', [-0.509, -0.009, 0].map((z) => z + ' -> ' + pipeHome(z).map((x) => x.toFixed(3)).join(' ')).join(' ; '), 'Thursday eye', PIPE.eye.join(' '))
})
