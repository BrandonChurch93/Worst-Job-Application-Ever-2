import { test } from 'vitest'
import { lateViewAt, WIN } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
const LEGS: [string, number, number, number][] = [['1a', 7.109, 41.767, 0.678], ['1b', 7.684, 42.44, 0.678], ['2a', 8.531, 41.018, 1.585], ['2b', 8.805, 42.049, 1.585], ['3a', 10.035, 40.699, 2.424], ['3b', 10.132, 41.861, 2.424], ['4a', 11.594, 40.689, 3.218], ['4b', 11.501, 41.852, 3.218]]
const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
const run = (tag: string, r1: number, r2: number, up1 = 6.7) => {
  const k1 = WIN.round[1], k2 = WIN.round[2], u1 = WIN.up[1]
  ;(WIN.round as any)[1] = r1; (WIN.round as any)[2] = r2; (WIN.up as any)[1] = up1
  const rows: string[] = []
  for (let n = 563; n <= 574; n += 1) {
    const v = lateViewAt(win, n) as any, q = win.ballAt(n), he = seen(v, [q.x, q.y, q.z + 0.5] as any)
    const hx = he.x * 960, hy = he.y * 540, r = he.ball * 540 / 2
    const dHe = Math.hypot(v.eye[0] - q.x, v.eye[1] - q.y, v.eye[2] - q.z - 0.5)
    let worst = 9, who = ''
    for (const [tag2, x, y, top] of LEGS) for (let k = 0; k <= 40; k++) {
      const z = -3 + top * k / 40, s = seen(v, [x, y, z] as any)
      if (!s.ahead) continue
      if (Math.hypot(v.eye[0] - x, v.eye[1] - y, v.eye[2] - z) >= dHe) continue
      const d = Math.hypot(s.x * 960 - hx, s.y * 540 - hy) / r
      if (d < worst) { worst = d; who = tag2 + (s.x * 960 < hx ? 'L' : 'R') }
    }
    rows.push(`${n}:${worst < 9 ? worst.toFixed(2) + who : '-'}`)
  }
  console.log('s74', tag, 'round', r1, r2, 'up', up1, '|', rows.join('  '))
  ;(WIN.round as any)[1] = k1; (WIN.round as any)[2] = k2; (WIN.up as any)[1] = u1
}
test('scan74', () => {
  console.log('s74 he', [562, 564, 566, 567, 568, 569, 570, 571, 572].map((n) => { const q = spanTake.ballAt(n) as any; return `${n}:${q.x.toFixed(2)},${q.y.toFixed(2)},${q.z.toFixed(2)}` }).join('  '))
  run('now ', 163, 169)
  run('r158', 158, 169); run('r155', 155, 165); run('r150', 150, 160); run('r145', 145, 160)
  run('r170', 170, 172); run('r185', 185, 180); run('r195', 195, 185); run('r200', 200, 190)
  run('up15', 163, 169, 15); run('up25', 163, 169, 25)
})
