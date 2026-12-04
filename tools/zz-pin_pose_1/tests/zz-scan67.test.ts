import { test } from 'vitest'
import { winRide, MOUTH } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { BALL } from '../src/table/layout'
import { WIRE } from '../src/table/draw'
const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
const him = (n: number) => { const q = spanTake.ballAt(n) as any; return [q.x, q.y, q.z] as any }
const run = (tag: string, set: any) => {
  const keep = JSON.parse(JSON.stringify(MOUTH)); Object.assign(MOUTH as any, set)
  const wy = 26.5 - WIRE.pin - (WIRE.tall * Math.sin(-WIRE.shut)) / BALL, wz = -1 + (WIRE.axle + WIRE.tall * Math.cos(WIRE.shut)) / BALL
  console.log('s67', tag, JSON.stringify(set), 'BALL', BALL, 'wire top y', wy.toFixed(2), 'z over floor', (wz + 1).toFixed(2))
  for (let n = 646; n <= 656; n++) {
    const v = winRide(win, n) as any, he = him(n), s = seen(v, he)
    const top = s.y - s.ball / 2, tail = s.y - 0.22 * s.ball, point = s.y + 0.28 * s.ball, bot = s.y + s.ball / 2
    const near = seen(v, [10, 22.55, -1] as any).y, far = seen(v, [10, 19.95, -1] as any).y
    const wire = seen(v, [10, wy, wz] as any)
    const hq = seen(v, [10, 19.75, 3] as any).y
    const red = Math.max(0, Math.min(point, near) - Math.max(tail, far)) / (point - tail)
    console.log('s67', tag, n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(0), 'size', s.ball.toFixed(3), 'glass', top.toFixed(3), bot.toFixed(3), 'arrow', tail.toFixed(3), point.toFixed(3), 'carpet', far.toFixed(3), near.toFixed(3), 'red share of arrow', red.toFixed(2), 'wire y', wire.y.toFixed(3), wire.ahead ? (wire.y > top && wire.y < bot ? 'ON GLASS' : wire.y >= bot ? 'under' : 'over') : 'behind lens', 'hqTop', hq.toFixed(3))
  }
  Object.assign(MOUTH as any, keep)
}
test('scan67', () => {
  run('K', {})
  run('low', { over: 0.5 })
  run('far', { over: 0.8, beyond: [3.0, 4.5], fov: [36, 44] })
  run('high', { over: 2.4 })
})
