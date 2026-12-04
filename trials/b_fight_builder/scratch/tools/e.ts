import { frameAt, cueAt } from '../../fight-wt/src/boss/fight/score'
import { fightPoseIn, FIGHT } from '../../fight-wt/src/boss/fight/choreo'
import { POSES } from '../../fight-wt/src/boss/finish/acting'
console.log('62.3', frameAt('62.3'), '62.4', frameAt('62.4'), '63.1', frameAt('63.1'), JSON.stringify(cueAt('62.4')), JSON.stringify(cueAt('62.3')))
const a = fightPoseIn(12294)!, b = fightPoseIn(FIGHT.until - 1)!
console.log('12294 == last', JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a.hands) === JSON.stringify(POSES.ready.hands), Math.round(a.x), Math.round(a.y), 'same from', (() => { let f = FIGHT.until - 1; while (JSON.stringify(fightPoseIn(f - 1)) === JSON.stringify(b)) f--; return f })())
