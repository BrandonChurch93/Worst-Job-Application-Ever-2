import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
const [a, b] = process.argv.slice(2).map(Number)
for (let n = a!; n <= b!; n += 0.25) { const q = take.ballAt(n); console.log(n.toFixed(2), q.x.toFixed(3), q.y.toFixed(3), q.z.toFixed(3)) }
