import { test } from 'vitest'
import { winRide } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { table } from '../src/table/layout'
test('scan65', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  const hq = (table as any).models.find((m: any) => m.id === 'corporate.hq')
  console.log('s65 hq', JSON.stringify(hq))
  for (const nm of ['window.5', 'window.6', 'windowsRoof', 'winLand', 'drainIn']) console.log('s65 name', nm, spanTake.frameOf(nm))
  for (let n = 634; n <= 648; n += 0.5) {
    const p = spanTake.ballAt(n) as any
    const v = winRide(win, n) as any, s = seen(v, [p.x, p.y, p.z] as any)
    const edge = seen(v, [10, hq.box[1] + hq.box[3], -3 + hq.h] as any), back = seen(v, [10, hq.box[1], -3 + hq.h] as any)
    console.log('s65', n, 'he', p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2), 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(0), 'seen', s.x.toFixed(2), s.y.toFixed(2), s.ball.toFixed(3), 'edge y', edge.y.toFixed(2), 'back y', back.y.toFixed(2))
  }
})
