import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as H, BANK_CUT } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { kickToClick2 as Bf } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.b'
import { kickToClick2 as P } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.p'
import { HOLD_PRESS } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/views.h'
import { createHash } from 'node:crypto'
let dB = 0, dP = 0, first = -1, cnt = 0
const h = createHash('md5')
for (let n = 416; n < 500; n += 0.25) { cnt++; const a = JSON.stringify(H(take, n)), b = JSON.stringify(Bf(take, n)), p = JSON.stringify(P(take, n)); h.update(a); if (a !== b) { dB++; if (first < 0) first = n } if (a !== p) dP++ }
console.log(`HOLD_PRESS ${HOLD_PRESS} BANK_CUT ${BANK_CUT}: of ${cnt} quarter-frame views ${dB} differ from the file before the cut (first ${first}), ${dP} from the pushed file; md5 of all ${h.digest('hex')}`)
