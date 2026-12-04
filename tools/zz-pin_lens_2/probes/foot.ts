import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/index'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { kickToClick2 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/click'
import { TIER_Y, floorZ, table } from '/home/user/workspace/wjae/src/table/layout'
const Y2 = TIER_Y[2]!, G2 = floorZ(2)
const n = Number(process.argv[2]), fx = Number(process.argv[3]), fy = Number(process.argv[4])
const v = kickToClick2(take, n)
let best: any = null
for (let x = 3; x <= 17; x += 0.02) for (let y = 0; y <= 13; y += 0.02) { const s = seen(v, [x, Y2 + y, G2] as V3); if (!s.ahead) continue; const d = Math.hypot(s.x - fx, (s.y - fy) * 9 / 16); if (!best || d < best.d) best = { d, x, y } }
console.log('eye', v.eye.map((q) => q.toFixed(2)).join(','), 'Street y', (v.eye[1] - Y2).toFixed(2), 'z over floor', (v.eye[2] - G2).toFixed(2))
console.log('foot on the floor at', best.x.toFixed(2), best.y.toFixed(2), 'miss', best.d.toFixed(4))
for (const p of table.posts) if (p.tier === 2) { const d = Math.hypot(p.c[0] - best.x, p.c[1] - Y2 - best.y); if (d < 1.2) console.log('post', p.id, p.c[0].toFixed(2), (p.c[1] - Y2).toFixed(2), 'r', p.r, 'd', d.toFixed(2)) }
for (const r of table.rails) for (const q of r.points) { const d = Math.hypot(q[0] - best.x, q[1] - Y2 - best.y); if (d < 0.8) console.log('rail', r.id, q.map((k: number) => k.toFixed(2)).join(','), 'd', d.toFixed(2)) }
