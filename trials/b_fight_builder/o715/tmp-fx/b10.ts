import { fightPoseAt, fightPlaceAt, MARK } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { legsAt, bladesAt, hullPointAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
import { FILM_BREAKS } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/breaks'
console.log('MARK', MARK)
const seg = (p: number[], a: number[], b: number[]) => { const dx = b[0]! - a[0]!, dy = b[1]! - a[1]!; const t = Math.max(0, Math.min(1, ((p[0]! - a[0]!) * dx + (p[1]! - a[1]!) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0]! - a[0]! - t * dx, p[1]! - a[1]! - t * dy) }
let prev = fightPlaceAt(9557), worst = 1e9, wf = 0
for (let f = 9558; f <= 9666; f++) {
  const [x, y, lift] = fightPlaceAt(f)
  const L = legsAt(f), B = bladesAt(f)
  let d = 1e9
  for (const l of L as any[]) { const ch = [l.hip, l.knee, l.spike ?? l.foot, l.foot]; for (let i = 0; i + 1 < ch.length; i++) d = Math.min(d, seg([x, y], ch[i], ch[i + 1])) }
  for (const b of B as any[]) d = Math.min(d, seg([x, y], b.root, b.tip))
  const hull = [[-165, -49], [275, -49], [275, 49], [-165, 49]].map(([a, b]) => hullPointAt(f, a!, b!, 121))
  for (let i = 0; i < 4; i++) d = Math.min(d, seg([x, y], hull[i]!, hull[(i + 1) % 4]!))
  if (d < worst) { worst = d; wf = f }
  const step = Math.hypot(x - prev[0], y - prev[1])
  const cr = (FILM_BREAKS as any[]).filter((b) => b.frame <= f && Math.hypot(b.x - x, b.y - y) < (b.r || 20) + 10 && lift < 20).map((b) => b.arena ?? b.thing)
  if (f % 3 === 0 || f >= 9630) console.log(f, Math.round(x), Math.round(y), Math.round(lift), 'step', step.toFixed(1), 'boss', Math.round(d), cr.join(','))
  prev = [x, y, lift]
}
console.log('least to the boss', Math.round(worst), 'at', wf)
