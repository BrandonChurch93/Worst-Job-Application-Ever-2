import { lensAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/lens/index.ts'
import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
for (const n of [629, 633, 637, 641, 642, 643, 653, 654]) { console.log(n, JSON.stringify(lensAt(n)), JSON.stringify(ballAt(n))) }
