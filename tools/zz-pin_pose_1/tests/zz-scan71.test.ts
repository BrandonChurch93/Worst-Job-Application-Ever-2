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
  let line = ''
  for (let n = 642; n <= 657; n++) {
    const v = winRide(win, n) as any, he = him(n), s = seen(v, he), was = winRide(win, n - 1) as any, sw = seen(was, him(n - 1))
    const top = s.y - s.ball / 2, tail = s.y - 0.22 * s.ball, point = s.y + 0.28 * s.ball, bot = s.y + s.ball / 2
    const near = seen(v, [10, 22.55, -1] as any).y, far = seen(v, [10, 19.95, -1] as any).y
    const wire = seen(v, [10, wy, wz] as any)
    const hq = seen(v, [10, 19.75, 3] as any).y
    const red = Math.max(0, Math.min(point, near) - Math.max(tail, far)) / (point - tail)
    const w = !wire.ahead ? '-' : wire.y >= bot ? 'u' : wire.y > point ? 'g' : wire.y > tail ? 'A' : wire.y > top ? 'g' : 'o'
    console.log('s71', tag, n, 'z', v.eye[2].toFixed(2), 'step', Math.hypot(v.eye[0] - was.eye[0], v.eye[1] - was.eye[1], v.eye[2] - was.eye[2]).toFixed(2), 'size', s.ball.toFixed(3), 'he', (s.x * 960).toFixed(0), (s.y * 540).toFixed(0), 'moves', ((s.y - sw.y) * 540).toFixed(0), 'red', red.toFixed(2), 'wire', w, 'hqTop', (hq * 540).toFixed(0))
  }
  Object.assign(MOUTH as any, keep)
}
test('scan71', () => {
  run('K   ', { low: 1.6 })
  run('c5  ', { low: 0.5, climb: 5 })
  run('c4  ', { low: 0.5, climb: 4 })
  run('c6.6', { low: 0.6, climb: 6 })
})
