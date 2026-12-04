import { fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { SEATS } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/seats'
for (const f of [9190, 9191, 9192]) { const p = fightPoseAt(f)!; console.log(f, fightPlaceAt(f), p.x, p.ground, JSON.stringify(p.hands), SEATS[`${f} hit`] ?? SEATS[`${f} ram`]) }
