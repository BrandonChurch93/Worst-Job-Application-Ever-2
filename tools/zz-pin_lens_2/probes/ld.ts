// load test: my lens file answers with finite numbers on every half frame of the take that lies in the scratch tree
import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { NAMES } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/take'
const a = take.frameOf(NAMES.kick), z = take.frameOf(NAMES.dark)
let bad = 0, c = 0, first = ''
for (let n = a; n <= z; n += 0.5) { c++; try { const v = kickToClick2(take, n); const ok = [...v.eye, ...v.at, v.fov].every((x) => Number.isFinite(x)); if (!ok) { bad++; if (!first) first = `not finite on ${n}` } } catch (e) { bad++; if (!first) first = `throws on ${n}: ${(e as Error).message}` } }
console.log(`kick ${a} to the end ${z}: ${c} half frames asked, ${bad} bad ${first}`)
