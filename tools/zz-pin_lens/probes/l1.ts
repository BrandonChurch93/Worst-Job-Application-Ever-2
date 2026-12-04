import { lens } from '/home/user/workspace/wjae/src/scenes/pinball/s01/lens'
import { lensAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
for (const n of [0, 30, 33]) { console.log(n, JSON.stringify((lens as any)({ n })), JSON.stringify(lensAt(n))) }
