import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as P } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.p'
import { kickToClick2 as H } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { HOLD_PRESS } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/views.h'
import { cover } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
let diff = 0, cnt = 0
for (let n = 416; n < 500; n += 0.25) { cnt++; if (JSON.stringify(P(take, n)) !== JSON.stringify(H(take, n))) diff++ }
console.log('HOLD_PRESS', HOLD_PRESS, 'frames (quarters) 416..499.75:', cnt, 'differ from pushed:', diff, 'first equal from', (() => { for (let n = 416; n < 500; n += 0.25) if (JSON.stringify(P(take, n)) === JSON.stringify(H(take, n))) return n })())
const out: string[] = []
for (let n = 416; n <= 429; n += 0.25) { const c = cover(H(take, n).eye, B(n)); out.push(n + ':' + c.wire + '/' + c.solid.toFixed(2) + (c.by.length ? '[' + c.by.join(',') + ']' : '')) }
console.log('cover wire/solid', out.join(' '))
