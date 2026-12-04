import { test } from 'vitest'
import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/take'
import { NAMES } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/take'
import { seen } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { flight, DOOR, lateViewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/late'
test('flight numbers', () => {
  const a = take.frameOf(NAMES.flight), b = take.frameOf(NAMES.carpet)
  const rows: string[] = []
  for (let n = a; n < b; n++) {
    const v = flight(take, n)
    const p = take.ballAt(n)
    const s = seen(v, [p.x, p.y, p.z + 0.5])
    const d = seen(v, DOOR)
    rows.push(`${n} ball x ${s.x.toFixed(3)} y ${s.y.toFixed(3)} size ${s.ball.toFixed(3)} | door x ${d.x.toFixed(3)} y ${d.y.toFixed(3)} ahead ${d.ahead.toFixed(1)} | eye ${v.eye.map((q) => q.toFixed(1)).join(',')}`)
  }
  const v2 = lateViewAt(take, b)!
  const p = take.ballAt(b); const s = seen(v2, [p.x, p.y, p.z + 0.5]); const d = seen(v2, DOOR)
  rows.push(`5.4 first ${b} ball x ${s.x.toFixed(3)} y ${s.y.toFixed(3)} size ${s.ball.toFixed(3)} | door x ${d.x.toFixed(3)} y ${d.y.toFixed(3)}`)
  console.log(rows.join('\n'))
})
