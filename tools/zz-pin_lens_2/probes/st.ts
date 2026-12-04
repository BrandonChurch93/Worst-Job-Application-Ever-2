import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/index'
import { eyeAt, K } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/click'
import { TIER_Y, floorZ } from '/home/user/workspace/wjae/src/table/layout'
const k = take.frameOf('houseKick'); const a = take.ballAt(k), b = take.ballAt(k + 1)
const w = 1 / (1 - Math.exp(-1 / K.die))
console.log('step', (b.x - a.x).toFixed(3), (b.y - a.y).toFixed(3), 'thrown whole', ((b.x - a.x) * w).toFixed(2), ((b.y - a.y) * w).toFixed(2))
for (const n of [502, 506, 510, 514, 516, 520, 525, 531, 574, 618]) { const e = eyeAt(take, n); const q = take.ballAt(n); console.log(n, 'eye', e[0].toFixed(2), (e[1] - TIER_Y[2]!).toFixed(2), (e[2] - floorZ(2)).toFixed(2), 'he', q.x.toFixed(2), (q.y - TIER_Y[2]!).toFixed(2), (q.z - floorZ(2)).toFixed(2)) }
