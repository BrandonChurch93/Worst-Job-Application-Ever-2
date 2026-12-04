import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
const [A, B, S] = process.argv.slice(2).map(Number)
let o = ''
for (let n = A!; n <= B!; n += S!) { const b = take.ballAt(n), a = take.ballAt(n - 1); o += `${n}: ${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)} v${Math.hypot(b.x - a.x, b.y - a.y).toFixed(2)} | ` }
console.log(o)
