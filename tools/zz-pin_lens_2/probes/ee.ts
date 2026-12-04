import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as plain } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { NAMES } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/take'
import { sub, len } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const c = take.frameOf(NAMES.click1)
const out: string[] = []
for (let n = c - 6; n <= c + 6; n++) {
  const a = plain(take, n - 1), b = plain(take, n)
  const h0 = take.ballAt(n - 1), h1 = take.ballAt(n)
  out.push(`${n}: lens ${len(sub(b.eye, a.eye)).toFixed(3)} he ${Math.hypot(h1.x - h0.x, h1.y - h0.y, h1.z - h0.z).toFixed(3)}`)
}
console.log('click', c, out.join(' | '))
