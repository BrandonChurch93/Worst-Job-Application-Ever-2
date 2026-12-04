import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, BALL, table } from '/home/user/workspace/wjae/src/table/layout'
const Y2 = TIER_Y[2]!
console.log('Y2', Y2, 'G2', floorZ(2), 'BALL', BALL, 'TIER_Y', TIER_Y, 'floors', floorZ(0), floorZ(1), floorZ(2))
for (let n = 500; n <= 634; n++) {
  const b = take.ballAt(n) as any
  const v = viewAt(take, n)!
  const w = seen(v, [b.x, b.y, b.z + 0.5])
  console.log(n, 'u', b.x.toFixed(2), 'v', (b.y - Y2).toFixed(2), 'z', (b.z - floorZ(2)).toFixed(2), 'sp', (b.speed ?? b.v ?? 0).toFixed?.(1), b.st ?? '', '| old view: he', w.x.toFixed(2), w.y.toFixed(2), 'ball', w.ball.toFixed(3))
}
console.log(Object.keys(take.ballAt(510)))
console.log(table.models.filter((m) => m.tier === 2).map((m) => `${m.id} box ${m.box.map((q, i) => (i === 1 ? q - Y2 : q).toFixed(2))} h ${m.h} ${m.sign ?? ''} ${m.signPx ?? ''} ${m.signAt ?? ''}`).join('\n'))
