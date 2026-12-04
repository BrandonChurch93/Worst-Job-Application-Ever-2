import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
for (const n of [100, 187, 300, 480]) { const b = take.ballAt(n); console.log(n, b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2)) }
