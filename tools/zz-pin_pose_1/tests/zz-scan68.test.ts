import { test } from 'vitest'
import { winRide, MOUTH } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { BALL } from '../src/table/layout'
import { WIRE } from '../src/table/draw'
const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
const him = (n: number) => { const q = spanTake.ballAt(n) as any; return [q.x, q.y, q.z] as any }
test('scan68', () => {
  const wy = 26.5 - WIRE.pin - (WIRE.tall * Math.sin(-WIRE.shut)) / BALL, wz = -1 + (WIRE.axle + WIRE.tall * Math.cos(WIRE.shut)) / BALL
  const hs = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0]
  console.log('s68 h      ', hs.map((h) => h.toFixed(1).padStart(9)).join(''))
  for (let n = 647; n <= 655; n++) {
    const row: string[] = []
    for (const h of hs) {
      ;(MOUTH as any).over = h
      const v = winRide(win, n) as any, s = seen(v, him(n))
      const top = s.y - s.ball / 2, tail = s.y - 0.22 * s.ball, point = s.y + 0.28 * s.ball, bot = s.y + s.ball / 2
      const near = seen(v, [10, 22.55, -1] as any).y, far = seen(v, [10, 19.95, -1] as any).y
      const wire = seen(v, [10, wy, wz] as any)
      const red = Math.max(0, Math.min(point, near) - Math.max(tail, far)) / (point - tail)
      const w = wire.y >= bot ? 'u' : wire.y > point ? 'g' : wire.y > tail ? 'A' : wire.y > top ? 'g' : 'o'
      row.push((red.toFixed(2) + w + (seen(v, [10, 19.75, 3] as any).y < 0 ? '!' : ' ')).padStart(9))
    }
    console.log('s68', n, '  ', row.join(''))
  }
  ;(MOUTH as any).over = 1.6
})
