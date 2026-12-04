import { fightPlaceAt, fightLiftAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
for (const f of [9440, 9457, 9464, 9484, 9500, 9520, 9540, 9550, 9557, 9575, 9599, 9601, 9607, 9613]) { const p = fightPlaceAt(f)!, l = fightLiftAt(f); console.log(f, p.map(v => Math.round(v)).join(', '), 'floor adds', ((l[0] + l[1]) / 2).toFixed(0)) }
