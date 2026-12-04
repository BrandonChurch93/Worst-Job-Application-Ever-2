import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { kickToClick2 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { cover } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { seen, type V3, type View } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { steelAt } from '/home/user/workspace/base/src/scenes/pinball/kit/path'
import * as P from '/home/user/workspace/base/src/scenes/pinball/kit/path'
import { floorZ } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2)
const ids = ((P as any).take?.steel ?? []).map((x: any) => x.id)
console.log('steel ids', ids.join(','))
for (let n = 490; n <= 499.51; n += 0.25) {
  const v = kickToClick2(take, n) as View
  const b = take.ballAt(n)
  const out: string[] = []
  for (const id of ids.length ? ids : ['steel.1', 'steel.2', 'steel.3']) {
    const s = steelAt(id, n)
    if (!s) continue
    const p: V3 = [s.x, s.y, G2 + 0.5]
    const q = seen(v, p)
    const c = cover(v.eye, p)
    const hd = Math.hypot(s.x - b.x, s.y - b.y)
    out.push(`${id} at ${s.x.toFixed(2)},${(s.y - 37.75).toFixed(2)} pic ${q.x.toFixed(2)}/${q.y.toFixed(2)} size ${q.ball.toFixed(3)} from him ${hd.toFixed(2)} | solid ${c.solid} wire ${c.wire} of 17 by ${c.by.join(',')}`)
  }
  console.log(n.toFixed(2), out.join(' ; '))
}
