import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/index'
import { seen, aim, type V3, type View } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { kickToClick2, eyeAt, K } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/click'
import { TIER_Y, floorZ, table, FLIP, FLIP_REACH, COS25, SIN25, MOUTH, MID, APRON_Y } from '/home/user/workspace/wjae/src/table/layout'
const Y2 = TIER_Y[2]!, G2 = floorZ(2)
const f = table.flippers.find((q) => q.id === 'street.flipper.right')!
const g = table.flippers.find((q) => q.id === 'street.flipper.left')!
const P = (x: number, v: number, z = 0): V3 => [x, Y2 + v, G2 + z]
const pts: Record<string, V3> = {
  'right flipper pivot': [f.pivot[0], f.pivot[1], G2], 'right flipper tip (rest)': [f.pivot[0] - FLIP_REACH * COS25, f.pivot[1] + FLIP_REACH * SIN25, G2],
  'left flipper tip (rest)': [g.pivot[0] + FLIP_REACH * COS25, g.pivot[1] + FLIP_REACH * SIN25, G2], 'left flipper pivot': [g.pivot[0], g.pivot[1], G2],
  'drain mouth left': P(MID - MOUTH.half, MOUTH.v), 'drain mouth right': P(MID + MOUTH.half, MOUTH.v), 'drain hole': P(MID, MOUTH.hole), 'apron top middle': [MID, APRON_Y, G2]
}
console.log('flipper reach', FLIP_REACH.toFixed(2), 'pivot', f.pivot.map((q) => q.toFixed(2)).join(','), 'Street y of pivot', (f.pivot[1] - Y2).toFixed(2), 'mouth', JSON.stringify(MOUTH), 'apron from', (APRON_Y - Y2).toFixed(2))
const show = (v: View, n: number) => { const b = take.ballAt(n); const w = seen(v, [b.x, b.y, b.z + 0.5]); console.log(`n ${n} fov ${v.fov.toFixed(1)} he ${w.x.toFixed(2)}/${w.y.toFixed(2)} ${w.ball.toFixed(3)} at ${b.x.toFixed(2)},${(b.y - Y2).toFixed(2)},${(b.z - G2).toFixed(2)} | ` + Object.entries(pts).map(([k, p]) => { const s = seen(v, p); return `${k} ${s.ahead ? s.x.toFixed(2) + '/' + s.y.toFixed(2) : 'behind'}` }).join('; ')) }
for (const n of [543, 560, 574, 590, 605, 618]) show(kickToClick2(take, n), n)
if (process.argv[2]) {
  const o = JSON.parse(process.argv[2]); const click = take.frameOf('click1'); const c = take.ballAt(click); const C: V3 = [c.x, c.y, c.z + 0.5]
  console.log('fixed frame', JSON.stringify(o))
  for (const n of [525, 530, 535, 543, 550, 560, 567, 574, 580, 590, 600, 610, 618]) { const eye = eyeAt(take, n); show({ eye, at: aim(eye, C, o.sx, o.sy, o.fov), fov: o.fov }, n) }
}
