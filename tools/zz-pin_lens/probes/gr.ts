import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
const [A, B] = process.argv.slice(2).map(Number)
let o = ''
for (let n = A!; n <= B!; n++) {
  const p = take.ballAt(n); const g: V3 = [p.x, p.y, p.z]
  const a = seen(viewAt(take, n - 1)!, g), b = seen(viewAt(take, n)!, g)
  const q = take.ballAt(n - 1); const h0 = seen(viewAt(take, n - 1)!, [q.x, q.y, q.z + 0.5]), h1 = seen(viewAt(take, n)!, [p.x, p.y, p.z + 0.5])
  o += `${n}: ground ${Math.hypot((b.x - a.x) * 1920, (b.y - a.y) * 1080).toFixed(0)} he ${Math.hypot((h1.x - h0.x) * 1920, (h1.y - h0.y) * 1080).toFixed(0)} | `
}
console.log(o)
