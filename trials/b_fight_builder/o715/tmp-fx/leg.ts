import { legsAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
import { STAB } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/act'
import { fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const r = (p: readonly number[]) => p.map((v) => Math.round(v)).join(',')
for (let f = 8938; f <= 8956; f++) { const l = legsAt(f)[STAB.leg]!; console.log(f, 'foot', r(l.foot), 'knee', r(l.knee), 'spike', r(l.spike), 'hip', r(l.hip), 'he', r(fightPlaceAt(f)!)) }
