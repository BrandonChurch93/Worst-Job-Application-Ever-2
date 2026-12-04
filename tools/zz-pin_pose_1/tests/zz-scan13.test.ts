import { test } from 'vitest'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { lateShotAt, DOORWAY, HQ } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  const take: any = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } }
  console.log('s13', 'HQ', JSON.stringify(HQ))
  const f = (q: any) => `${q.x.toFixed(2)},${q.y.toFixed(2)}${q.ahead ? '' : '!'}`
  let prev: any = null
  for (let n = spanTake.frameOf('s05'); n < spanTake.frameOf('shot5.6'); n += 1) {
    const b = spanTake.ballAt(n); const s = lateShotAt(take, n)!; const v = s.lens(take, n)
    const he = seen(v, [b.x, b.y, b.z])
    const post0 = seen(v, [9.5, 21.35, -1]), post1 = seen(v, [9.5, 21.35, 1.5])
    const r0 = seen(v, [10, 38.65, -3]), r1 = seen(v, [10, 37.55, -2])
    const dw = seen(v, DOORWAY), top = seen(v, [HQ.mid[0], HQ.mid[1], HQ.mid[2] + HQ.tall / 2]), gate = seen(v, [10, 26.3, -1])
    const sp = prev ? Math.hypot(v.eye[0] - prev[0], v.eye[1] - prev[1], v.eye[2] - prev[2]) : 0; prev = v.eye
    if (n % 2 === 0 || Math.abs(n - 933) < 5) console.log(`s13 ${n} ${s.view.slice(0, 2)} he ${f(he)} size ${he.ball.toFixed(3)} | post ${f(post0)}..${f(post1)} | ramp ${f(r0)} ${f(r1)} | doorway ${f(dw)} hqTop ${f(top)} gate ${f(gate)} | eye ${v.eye.map((x: number) => x.toFixed(1)).join(',')} step ${sp.toFixed(2)}`)
  }
})
