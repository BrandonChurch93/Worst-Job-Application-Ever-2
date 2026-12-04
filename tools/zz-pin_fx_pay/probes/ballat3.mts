import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
let p: any = ballAt(656)
for (let n = 657; n <= 694; n++) { const b = ballAt(n) as any; console.log(n, b.x.toFixed(2), b.y.toFixed(2), (b.z ?? 0).toFixed(2), 'step', Math.hypot(b.x-p.x,b.y-p.y,(b.z??0)-(p.z??0)).toFixed(2)); p = b }
