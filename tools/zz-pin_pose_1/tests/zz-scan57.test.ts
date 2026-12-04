import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, streetFlipper } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
test('scan57', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  const pv = streetFlipper()
  for (const nm of ['click3', 's05', 'shoulder', 'windUp', 'doorLit', 'rampOn']) { let a = 'none', b = 'none'; try { a = String(t.frameOf(nm)) } catch {} try { b = String(win.frameOf(nm)) } catch {} console.log('s57 name', nm, 'kit', a, 'span', b) }
  for (let n = 558; n <= 566; n += 0.5) {
    const out: string[] = []
    for (const [tag, tk] of [['kit', t], ['span', win]] as any) {
      const v = lateViewAt(tk, n) as any, q = tk.ballAt(n) as any
      if (!v) { out.push(tag + ' null'); continue }
      const he = seen(v, [q.x, q.y, q.z + 0.5] as any), p = seen(v, [pv[0], pv[1], pv[2] + 0.3] as any)
      out.push(`${tag} eye ${v.eye.map((x: number) => x.toFixed(2)).join(' ')} fov ${v.fov.toFixed(1)} he ${(he.x * 960).toFixed(0)},${(he.y * 540).toFixed(0)} ${he.ball.toFixed(3)} at ${q.x.toFixed(2)} ${q.y.toFixed(2)} ${q.z.toFixed(2)} pivot ${(p.x * 960).toFixed(0)},${(p.y * 540).toFixed(0)}`)
    }
    console.log('s57', n, out.join(' || '))
  }
})
