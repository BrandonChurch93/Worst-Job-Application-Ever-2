import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as view } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { seen, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y } from '/home/user/workspace/green/src/table/layout'
const W = take.frameOf('wallTop' as never), Y2 = TIER_Y[2]!
const out: string[] = []
for (let n = W - 2; n <= W + 2; n += 0.25) {
  const b = take.ballAt(n), v = view(take, n) as View, s = seen(v, [b.x, b.y, b.z + 0.5])
  out.push(`${n.toFixed(2)}: Street y ${(b.y - Y2).toFixed(3)} x ${b.x.toFixed(2)} | in the picture ${(s.y * 540).toFixed(0)} pixels down`)
}
console.log('wall on', W); console.log(out.join('\n'))
