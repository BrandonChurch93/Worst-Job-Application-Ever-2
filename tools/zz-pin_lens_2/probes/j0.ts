import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { winRide, WIN, MOUTH, HQ, roofAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/late'
import { seen, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL, MID } from '/home/user/workspace/green/src/table/layout'
const hq = table.models.find((m) => m.id === 'corporate.hq')!
console.log('BALL', BALL, 'MID', MID, 'TIER_Y', TIER_Y.join(','), 'floorZ', [0, 1, 2].map((i) => floorZ(i)).join(','), 'HQ box', hq.box.join(','), 'h', hq.h, 'HQ.mid', HQ.mid.join(','), 'roofAt', roofAt(take))
for (const nm of ['s05', 'hqStrike', 'jackpot', 'windowsRoof', 'winLand', 'drainIn', 'tube', 'flight']) { try { console.log(nm, take.frameOf(nm)) } catch (e) { console.log(nm, 'none') } }
for (let n = 612; n <= 650; n++) {
  const v = winRide(take, n) as View
  const b = take.ballAt(n)
  const p: V3 = [b.x, b.y, b.z + 0.5]
  const q = seen(v, p)
  console.log(n, 'he', b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), '| pic', q.x.toFixed(3), q.y.toFixed(3), 'size(h)', q.ball.toFixed(3), 'w', (q.ball * 9 / 16).toFixed(3), '| eye', v.eye.map((x) => x.toFixed(2)).join(','), 'fov', v.fov.toFixed(1), 'dist', Math.hypot(v.eye[0] - p[0], v.eye[1] - p[1], v.eye[2] - p[2]).toFixed(2))
}
