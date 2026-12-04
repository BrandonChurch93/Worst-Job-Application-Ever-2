import { frameAt } from '../../fight-wt/src/boss/fight/score'
import { fightSpanIn, fightPlaceIn } from '../../fight-wt/src/boss/fight/choreo'
for (const at of ['62.4', '63.1', '63.2+']) {
  const c = frameAt(at)
  for (let f = c - 6; f <= c + 8; f += 2) { const s = fightSpanIn(f)!, pl = fightPlaceIn(f)!; console.log(at, f, 'mid', pl.map(Math.round).join(','), 'low', Math.round(s.low), 'high', Math.round(s.high)) }
}
const s = fightSpanIn(8900)!; console.log('stand 8900', Math.round(s.low), Math.round(s.high))
