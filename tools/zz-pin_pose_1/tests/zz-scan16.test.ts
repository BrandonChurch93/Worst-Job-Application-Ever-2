import { test } from 'vitest'
import { take, viewAt } from '../src/scenes/pinball/kit/lens'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => { for (let n = 876; n <= 976; n += 1) { const b = take.ballAt(n); const v = viewAt(take, n)!; const s = seen(v, [b.x, b.y, b.z + 0.5]); if (!s.ahead || n % 10 === 6) console.log(`s16 ${n} ${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)} eye ${v.eye.map((x) => x.toFixed(1))} at ${v.at.map((x) => x.toFixed(1))} seen ${s.x.toFixed(2)},${s.y.toFixed(2)} ${s.ahead}`) } })
