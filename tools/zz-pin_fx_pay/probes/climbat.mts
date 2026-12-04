import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
import { table } from '/home/user/workspace/wja-view/src/table/layout.ts'
const hq: any = (table as any).models.find((m: any) => m.id === 'corporate.hq')
console.log(JSON.stringify(hq))
for (let n = 617; n <= 643; n++) { const b = ballAt(n) as any; console.log(n, b.x.toFixed(2), b.y.toFixed(2), (b.z ?? 0).toFixed(2)) }
