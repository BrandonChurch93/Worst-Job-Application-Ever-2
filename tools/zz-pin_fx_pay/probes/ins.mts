import { table } from '/home/user/workspace/wja-view/src/table/layout.ts'
import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
const t: any = table
console.log(JSON.stringify(t.inserts.filter((i: any) => i.id.startsWith('corporate.insert'))))
console.log(JSON.stringify(t.flippers.filter((i: any) => i.id.startsWith('corporate.flipper'))))
console.log(JSON.stringify(t.openings.filter((i: any) => i.id === 'corporate.exit')))
for (let n = 641; n <= 657; n++) { const b = ballAt(n) as any; console.log(n, b.x.toFixed(2), b.y.toFixed(2), (b.z ?? 0).toFixed(2)) }
