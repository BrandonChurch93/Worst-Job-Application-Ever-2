import { fightPoseIn, fightLiftIn } from '../../fight-wt/src/boss/fight/choreo'
import { floorHigh, toPage } from '../../fight-wt/src/boss/finish/acting'
const UP = Math.PI / 2 - 0.698
for (let f = 9858; f <= 9872; f++) { const p = fightPoseIn(f)!, l = fightLiftIn(f); console.log(f, [0, 1].map((i) => { const c = toPage({ ...p, rise: 1, tip: UP }, p.feet[i]![0], p.feet[i]![1], 0); return `${Math.round(c.x)},${Math.round(c.y)} z ${c.z.toFixed(1)} drawn ${(c.z - l[i]!).toFixed(1)} floor ${floorHigh(c.x, c.y, f).toFixed(1)}` }).join(' | ')) }
