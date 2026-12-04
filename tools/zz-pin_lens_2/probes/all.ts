import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import * as L from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { kickToClick2 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { lens as l3 } from '/home/user/workspace/base/src/scenes/pinball/s03/lens'
import { lens as l4 } from '/home/user/workspace/base/src/scenes/pinball/s04/lens'
let bad = 0
for (let n = 0; n < 720; n++) { try { const v = kickToClick2(take, n); if (![...v.eye, ...v.at, v.fov].every(Number.isFinite)) { bad++; console.log('not a number on', n) } } catch (e) { bad++; console.log('THROW', n, String(e).slice(0, 120)) } }
console.log('kickToClick2 on every frame 0 to 719: faults', bad)
console.log(Object.keys(L).join(' '))
let b2 = 0
for (let n = 0; n < 720; n++) for (const l of [l3, l4] as any[]) { try { if (typeof l === 'function') l(n) } catch (e) { b2++; if (b2 < 4) console.log('THROW span lens', n, String(e).slice(0, 160)) } }
console.log('s03 and s04 lens on every frame: throws', b2, typeof l3, typeof l4)
