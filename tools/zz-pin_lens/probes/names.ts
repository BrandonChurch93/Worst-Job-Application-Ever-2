import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { NAMES } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/take'
for (const [k, v] of Object.entries(NAMES)) { try { console.log(k, v, take.frameOf(v as string)) } catch (e) { console.log(k, v, 'NONE') } }
