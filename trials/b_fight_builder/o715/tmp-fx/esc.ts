import { legsAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
import { SWIPE, swipeAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/act'
import { boltAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/look1/marks'
import { fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const r = (p: readonly number[]) => p.map((v) => Math.round(v)).join(',')
const d = (a: readonly number[], b: readonly number[]) => Math.round(Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!))
console.log(JSON.stringify(SWIPE))
for (let f = 9186; f <= 9200; f++) { const l = legsAt(f)[SWIPE.leg]!, p = fightPlaceAt(f)!; console.log(f, 'k', swipeAt(f)?.k.toFixed(2), 'foot', r(l.foot), 'knee', r(l.knee), 'he', r(p), 'gap foot', d(l.foot, p), 'knee', d(l.knee, p)) }
for (let f = 9234; f <= 9247; f++) { const b = boltAt(f), p = fightPlaceAt(f)!; console.log(f, 'glow', b.glow ? r(b.glow.at) + ' size ' + Math.round(b.glow.size) : '-', 'fly', b.fly ? r(b.fly.a) + ' > ' + r(b.fly.b) : '-', 'he', r(p)) }
