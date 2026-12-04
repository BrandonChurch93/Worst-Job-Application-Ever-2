import { fightPoseAt, fightPlaceAt, fightLimbsAt, fightFxAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
for (let f = 9039; f <= 9048; f++) { const p = fightPoseAt(f)!, at = fightPlaceAt(f)!
  console.log(f, 'x', at[0].toFixed(1), 'lift', at[2].toFixed(1), 'hands', p.hands.map((h) => [(at[0] + h[0] * 1.5).toFixed(1), (at[2] + h[1] * 1.5).toFixed(1)].join(',')).join(' | '), 'raw', JSON.stringify(p.hands.map((h) => h.map((v) => +v.toFixed(1)))), 'limbs', fightLimbsAt(f)!.slice(0, 2).map((l) => l.map((v) => v.toFixed(0)).join('/')).join(' '),
   'sparks', fightFxAt(f).sparks.filter((k) => k.line).map((k) => [k.x.toFixed(0), k.z.toFixed(0)].join(',')).join(' ')) }
