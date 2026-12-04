// eq.ts: his distance and the steel ball's from a lay's lens (views read from a figures file of dv.ts), and how far the lens would have to stand
// off its place, along the line from the steel ball to him, for both to be equally far (equal balls are then equally large)
import { readFileSync } from 'node:fs'
import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { sub, len, dot, unit, add, mul, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { steelAt } from '/tmp/sglib.ts'
const o = JSON.parse(process.argv[2] ?? '{}'), D = JSON.parse(readFileSync(o.file, 'utf8'))
for (let n = o.from ?? 434; n <= (o.to ?? 452); n++) {
  const st = steelAt(n); if (!st || !D[n]) { console.log(n, 'no steel ball'); continue }
  const e = D[n][0] as V3, b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5], dh = len(sub(m, e)), ds = len(sub(st, e)), u = unit(sub(m, st)), mid = mul(add(m, st), 0.5), shift = dot(sub(mid, e), u)
  console.log(`${n} he ${b.x.toFixed(2)},${(b.y - 37.75).toFixed(2)} steel ${st[0].toFixed(2)},${(st[1] - 37.75).toFixed(2)} apart ${len(sub(m, st)).toFixed(2)} | from the lens: he ${dh.toFixed(2)}, steel ${ds.toFixed(2)}, steel larger by ${((dh / ds - 1) * 100).toFixed(0)} % | equal if the lens stood ${shift.toFixed(2)} balls nearer his side (along ${u.map((x) => x.toFixed(2)).join(',')})`)
}
throw new Error('DONE')
