import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as plain } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { poseOf, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { seatAt } from '/home/user/workspace/green/src/scenes/pinball/s03/hero'
const o = JSON.parse(process.argv[2] ?? '{}')
const e1 = poseOf(plain(take, 444) as View).eye, e2 = [e1[0] + 300, e1[1] - 200, e1[2] + 150]
const f = (t: number[]) => t.map((x) => x.toFixed(3)).join(',')
for (const n of [441, 444, 445]) { const a = seatAt(n, (o.rev ? e2 : e1) as never)!, b = seatAt(n, (o.rev ? e1 : e2) as never)!; console.log(n, o.rev ? 'far eye first' : 'own eye first', f(a.tip), '| second', f(b.tip)) }
console.log('eye', f(e1 as number[]))
