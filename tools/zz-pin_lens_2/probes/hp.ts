import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
for (let n = 414; n <= 432; n++) { const b = take.ballAt(n); console.log(n, b.x.toFixed(2), (b.y-37.75).toFixed(2), (b.z+3).toFixed(2)) }
