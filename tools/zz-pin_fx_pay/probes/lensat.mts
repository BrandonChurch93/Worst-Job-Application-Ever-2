import { lensAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/lens/index.ts'
import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
for (const n of [664, 666, 668]) { console.log(n, JSON.stringify(lensAt(n)), JSON.stringify(ballAt(n))) }
