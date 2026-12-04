import { fightLiftIn, fightFxIn } from '../../fight-wt/src/boss/fight/choreo'
for (const f of [9192, 9200, 9210]) console.log(f, fightLiftIn(f).map(Math.round), fightFxIn(f).sparks.filter((s) => s.dust).slice(-3).map((s) => [Math.round(s.x), Math.round(s.y), +s.z.toFixed(1), +s.r.toFixed(1), +s.a.toFixed(2)]))
