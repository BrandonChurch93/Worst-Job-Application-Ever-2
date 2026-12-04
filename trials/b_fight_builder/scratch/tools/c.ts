import { frameAt } from '../../fight-wt/src/boss/fight/score'
import { fightPlaceIn, bossAt } from '../../fight-wt/src/boss/fight/choreo'
for (const at of ['49.3', '50.1', '50.2', '50.2+', '50.3', '50.4', '50.4e', '50.4+', '50.4a', '51.1', '51.1a', '51.3', '51.4', '52.1', '52.2', '52.3']) { const f = frameAt(at), p = fightPlaceIn(f)!, b = bossAt(f); console.log(at, f, p.map(Math.round).join(','), 'boss', Math.round(b.x), Math.round(b.y)) }
