import { lateViewAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/lens/late.ts'
import * as take from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
const o: Record<string, unknown> = {}
for (let n = 641; n <= 657; n++) o[n] = lateViewAt(take as any, n)
console.log(JSON.stringify(o))
