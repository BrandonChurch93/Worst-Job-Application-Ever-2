import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
for (let n = 644; n <= 660; n++) { const b = ballAt(n) as any; console.log(n, b.x.toFixed(2), b.y.toFixed(2), (b.z ?? 0).toFixed(2), b.fire) }
